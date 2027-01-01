import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Store } from "lucide-react";

export function compactMoney(n: number) {
  return new Intl.NumberFormat("en-NG", { notation: "compact", maximumFractionDigits: 1 }).format(
    n,
  );
}

// Admin RPCs that exist in the database but aren't in the generated Database types yet.
// Must stay a call on `supabase` itself, not a bare extracted reference --
// supabase.rpc() is a normal method that reads `this.rest` internally, so
// aliasing it directly (`const x = supabase.rpc`) and calling `x(...)` loses
// that binding and throws "Cannot read properties of undefined (reading 'rest')".
export function rpcAdmin(
  fn: string,
  args: Record<string, unknown>,
): Promise<{ data: unknown; error: { message: string } | null }> {
  return supabase.rpc(fn as never, args as never) as unknown as Promise<{
    data: unknown;
    error: { message: string } | null;
  }>;
}

export function Stat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon?: typeof Store;
}) {
  return (
    <Card className="rounded-[14px]">
      <CardContent className="flex flex-col gap-2 px-[18px] py-4">
        <div className="flex items-center justify-between gap-2">
          <p className="line-clamp-2 text-[13px] font-semibold leading-tight text-muted-foreground">
            {label}
          </p>
          {Icon && (
            <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-avatar text-avatar-foreground">
              <Icon className="size-4" aria-hidden="true" />
            </span>
          )}
        </div>
        <p className="num text-[26px] leading-tight tracking-[-0.5px]">{value}</p>
      </CardContent>
    </Card>
  );
}
