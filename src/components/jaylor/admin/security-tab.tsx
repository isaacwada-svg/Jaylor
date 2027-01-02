import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { StitchDivider } from "@/components/jaylor/stitch-divider";
import { getErrorMessage } from "@/lib/utils";
import { rpcAdmin } from "@/components/jaylor/admin/shared";

type DriftReport = {
  checked_at: string;
  ok: boolean;
  tables_without_rls: string[];
  public_role_policies: string[];
  unexpected_anon_grants: string[];
  unexpected_authenticated_grants: string[];
};

const DRIFT_LABELS: Record<keyof Omit<DriftReport, "checked_at" | "ok">, string> = {
  tables_without_rls: "Tables with RLS disabled",
  public_role_policies: "Policies targeting the public role instead of anon/authenticated",
  unexpected_anon_grants: "Grants anon shouldn't hold",
  unexpected_authenticated_grants: "Grants authenticated shouldn't hold",
};

function MfaSection() {
  const queryClient = useQueryClient();
  const [enrolling, setEnrolling] = useState(false);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  const { data: factors, isLoading } = useQuery({
    queryKey: ["mfa-factors"],
    queryFn: async () => {
      const { data, error } = await supabase.auth.mfa.listFactors();
      if (error) throw error;
      return data;
    },
  });

  const enabled = (factors?.totp.length ?? 0) > 0;

  async function startEnrollment() {
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp" });
      if (error) throw error;
      setFactorId(data.id);
      setQrCode(data.totp.qr_code);
      setSecret(data.totp.secret);
      setEnrolling(true);
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not start enrollment"));
    } finally {
      setBusy(false);
    }
  }

  async function verifyEnrollment() {
    if (!factorId || code.trim().length !== 6) {
      toast.error("Enter the 6-digit code from your authenticator app");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: code.trim() });
      if (error) throw error;
      toast.success("Two-factor authentication enabled");
      setEnrolling(false);
      setFactorId(null);
      setQrCode(null);
      setSecret(null);
      setCode("");
      queryClient.invalidateQueries({ queryKey: ["mfa-factors"] });
    } catch (error) {
      toast.error(getErrorMessage(error, "That code didn't match — try again"));
    } finally {
      setBusy(false);
    }
  }

  async function disable() {
    const existing = factors?.totp[0];
    if (!existing) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.mfa.unenroll({ factorId: existing.id });
      if (error) throw error;
      toast.success("Two-factor authentication turned off");
      queryClient.invalidateQueries({ queryKey: ["mfa-factors"] });
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not turn this off"));
    } finally {
      setBusy(false);
    }
  }

  if (isLoading) return <Skeleton className="h-24 rounded-xl" />;

  return (
    <div className="rounded-xl border border-border p-4">
      <div className="flex items-center justify-between">
        <p className="font-medium">Two-factor authentication</p>
        <Badge
          className={
            enabled ? "border-paid/40 bg-paid/10 text-paid" : "border-border text-muted-foreground"
          }
          variant={enabled ? undefined : "outline"}
        >
          {enabled ? "Enabled" : "Not enabled"}
        </Badge>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Adds a code from an authenticator app (Google Authenticator, Authy, 1Password, etc.) on top
        of your password when you sign in. Optional, for your own admin account only.
      </p>

      {enabled ? (
        <Button variant="outline" className="mt-3" onClick={disable} disabled={busy}>
          {busy ? "Turning off..." : "Turn off two-factor authentication"}
        </Button>
      ) : enrolling ? (
        <div className="mt-3 space-y-3">
          {qrCode && (
            <img
              src={qrCode}
              alt="Scan this QR code in your authenticator app"
              className="size-40"
            />
          )}
          {secret && (
            <p className="text-xs text-muted-foreground">
              Or enter this code manually: <span className="figures">{secret}</span>
            </p>
          )}
          <div className="space-y-2">
            <Label htmlFor="mfa-code">6-digit code</Label>
            <Input
              id="mfa-code"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setEnrolling(false);
                setFactorId(null);
              }}
              disabled={busy}
            >
              Cancel
            </Button>
            <Button onClick={verifyEnrollment} disabled={busy}>
              {busy ? "Verifying..." : "Verify and enable"}
            </Button>
          </div>
        </div>
      ) : (
        <Button className="mt-3" onClick={startEnrollment} disabled={busy}>
          {busy ? "Starting..." : "Enable two-factor authentication"}
        </Button>
      )}
    </div>
  );
}

export function SecurityTab() {
  const queryClient = useQueryClient();
  const [running, setRunning] = useState(false);

  const { data: latest, isLoading } = useQuery({
    queryKey: ["rls-drift-latest"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("rls_drift_checks")
        .select("*")
        .order("checked_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  async function runCheck() {
    setRunning(true);
    try {
      const { error } = await rpcAdmin("check_rls_drift", {});
      if (error) throw error;
      toast.success("Drift check complete");
      queryClient.invalidateQueries({ queryKey: ["rls-drift-latest"] });
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not run the check"));
    } finally {
      setRunning(false);
    }
  }

  const report = latest?.report as unknown as DriftReport | undefined;

  return (
    <div className="space-y-4">
      <MfaSection />
      <StitchDivider />
      <p className="text-sm text-muted-foreground">
        Re-checks the same grant/policy conditions the security audit's L2 and L9 findings fixed —
        anon holding more than its narrow allowed set, authenticated reaching admin-only tables, a
        table with RLS disabled, or a policy targeting the bare public role. Scheduled weekly if
        pg_cron is enabled on this project; run manually any time below.
      </p>
      <Button onClick={runCheck} disabled={running}>
        {running ? "Running..." : "Run check now"}
      </Button>

      {isLoading ? (
        <Skeleton className="h-24 rounded-xl" />
      ) : !report ? (
        <p className="text-sm text-muted-foreground">No check has run yet.</p>
      ) : (
        <div className="rounded-xl border border-border p-4">
          <div className="flex items-center justify-between">
            <Badge
              className={
                report.ok
                  ? "border-paid/40 bg-paid/10 text-paid"
                  : "border-owed/40 bg-owed/10 text-owed"
              }
            >
              {report.ok ? "No drift found" : "Drift found"}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {new Date(report.checked_at).toLocaleString()}
            </span>
          </div>
          {!report.ok && (
            <div className="mt-3 space-y-2">
              {(Object.keys(DRIFT_LABELS) as (keyof Omit<DriftReport, "checked_at" | "ok">)[]).map(
                (key) =>
                  report[key]?.length > 0 ? (
                    <div key={key} className="text-sm">
                      <p className="font-medium">{DRIFT_LABELS[key]}</p>
                      <p className="text-xs text-muted-foreground">{report[key].join(", ")}</p>
                    </div>
                  ) : null,
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
