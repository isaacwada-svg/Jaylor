import { createFileRoute } from "@tanstack/react-router";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { applyMessageStatus, extractStatuses } from "@/lib/whatsapp-send.server";
import { issueLoginCode, touchContactWindow } from "@/lib/portal-login.server";
import { tryConsumeAiDesignVerification } from "@/lib/ai-design-verification.server";

type InboundMessage = { id?: string; from?: string; type?: string; text?: { body?: string } };

function extractMessages(payload: unknown): InboundMessage[] {
  const value = (
    payload as {
      entry?: Array<{ changes?: Array<{ value?: { messages?: InboundMessage[] } }> }>;
    }
  )?.entry?.[0]?.changes?.[0]?.value;
  return value?.messages ?? [];
}

function classifyEvent(
  payload: unknown,
): "whatsapp.status" | "whatsapp.message" | "whatsapp.other" {
  const value = (
    payload as {
      entry?: Array<{
        changes?: Array<{ value?: { statuses?: unknown[]; messages?: unknown[] } }>;
      }>;
    }
  )?.entry?.[0]?.changes?.[0]?.value;
  if (value?.statuses?.length) return "whatsapp.status";
  if (value?.messages?.length) return "whatsapp.message";
  return "whatsapp.other";
}

/** Verifies Meta's `X-Hub-Signature-256: sha256=<hex>` HMAC over the raw request body. */
function verifyMetaSignature(
  rawBody: string,
  signatureHeader: string | null,
  appSecret: string,
): boolean {
  if (!signatureHeader) return false;
  const [scheme, hex] = signatureHeader.split("=");
  if (scheme !== "sha256" || !hex) return false;
  const expected = createHmac("sha256", appSecret).update(rawBody).digest("hex");
  const expectedBytes = Buffer.from(expected, "hex");
  const givenBytes = Buffer.from(hex, "hex");
  if (expectedBytes.length !== givenBytes.length) return false;
  return timingSafeEqual(expectedBytes, givenBytes);
}

const LOGIN_INTENT = /(jaylor\s*login|sign\s*in|log\s*in|my\s*code|code)/i;

async function processDelivery(event: string, payload: unknown) {
  if (event === "whatsapp.status") {
    for (const status of extractStatuses(payload)) {
      await applyMessageStatus(status.id, status.status, status.error);
    }
    return;
  }

  if (event === "whatsapp.message") {
    for (const message of extractMessages(payload)) {
      const from = (message.from ?? "").replace(/\D/g, "");
      if (!from) continue;
      await touchContactWindow(from);
      const body = message.text?.body ?? "";
      if (message.type === "text") {
        if (LOGIN_INTENT.test(body)) await issueLoginCode(from);
        await tryConsumeAiDesignVerification(from, body);
      }
    }
  }
}

export const Route = createFileRoute("/api/public/whatsapp/webhook")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      // Meta calls this once, with a verify token you choose, when you set or
      // change the webhook URL in the Meta App dashboard.
      GET: async ({ request }) => {
        const verifyToken = process.env["WHATSAPP_WEBHOOK_VERIFY_TOKEN"];
        const url = new URL(request.url);
        const mode = url.searchParams.get("hub.mode");
        const token = url.searchParams.get("hub.verify_token");
        const challenge = url.searchParams.get("hub.challenge");
        if (!verifyToken || mode !== "subscribe" || token !== verifyToken || !challenge) {
          return new Response("Forbidden", { status: 403 });
        }
        return new Response(challenge);
      },
      POST: async ({ request }) => {
        const appSecret = process.env["WHATSAPP_APP_SECRET"];
        if (!appSecret) return new Response("Not configured", { status: 500 });

        const rawBody = await request.text();
        const signature = request.headers.get("X-Hub-Signature-256");
        if (!verifyMetaSignature(rawBody, signature, appSecret)) {
          return new Response("Invalid signature", { status: 401 });
        }

        let payload: unknown;
        try {
          payload = JSON.parse(rawBody);
        } catch {
          return new Response("Invalid body", { status: 400 });
        }

        // Meta has no single delivery-id header, so hash the verified raw body --
        // this dedupes exact retries the same way the delivery id used to.
        const deliveryId = createHash("sha256").update(rawBody).digest("hex");
        const event = classifyEvent(payload);

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        const { error: insertError } = await supabaseAdmin
          .from("whatsapp_webhook_events")
          .insert({ delivery_id: deliveryId, event, payload: payload as never });
        if (insertError && insertError.code !== "23505") {
          console.error("Webhook store failed", insertError);
          return new Response("Store failed", { status: 500 });
        }

        const { data: row, error: readError } = await supabaseAdmin
          .from("whatsapp_webhook_events")
          .select("id, processed_at")
          .eq("delivery_id", deliveryId)
          .maybeSingle();
        if (readError || !row) return new Response("Store failed", { status: 500 });
        if (row.processed_at) return new Response("ok");

        try {
          await processDelivery(event, payload);
        } catch (cause) {
          const message = cause instanceof Error ? cause.message : "Processing failed";
          await supabaseAdmin
            .from("whatsapp_webhook_events")
            .update({ processing_error: message.slice(0, 2000) })
            .eq("id", row.id);
          return new Response("Processing failed", { status: 500 });
        }

        await supabaseAdmin
          .from("whatsapp_webhook_events")
          .update({ processed_at: new Date().toISOString(), processing_error: null })
          .eq("id", row.id);

        return new Response("ok");
      },
    },
  },
});
