import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { rpcAdmin, Stat } from "@/components/jaylor/admin/shared";

type PlatformHealth = {
  errors_last_hour: number;
  errors_last_24h: number;
  webhook_total_24h: number;
  webhook_failed_24h: number;
  signups_24h: number;
  orders_24h: number;
  payments_24h: number;
  active_stores: number;
  inactive_stores: number;
  last_rls_check: { ok: boolean; checked_at: string } | null;
};

export function HealthTab() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-platform-health"],
    queryFn: async () => {
      const { data, error } = await rpcAdmin("admin_platform_health", {});
      if (error) throw error;
      return data as unknown as PlatformHealth;
    },
    refetchInterval: 60_000,
  });

  if (isLoading || !data) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
    );
  }

  const webhookFailRate =
    data.webhook_total_24h > 0
      ? Math.round((data.webhook_failed_24h / data.webhook_total_24h) * 100)
      : 0;
  const isHealthy = data.errors_last_hour === 0 && webhookFailRate < 10;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl">System health</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Live signals from edge function errors, WhatsApp webhook delivery, and platform
            activity. Refreshes every minute.
          </p>
        </div>
        <Badge
          className={
            isHealthy
              ? "border-paid/40 bg-paid/10 text-paid"
              : "border-owed/40 bg-owed/10 text-owed"
          }
        >
          {isHealthy ? "Healthy" : "Needs attention"}
        </Badge>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="Errors (last hour)" value={String(data.errors_last_hour)} />
        <Stat label="Errors (24h)" value={String(data.errors_last_24h)} />
        <Stat
          label="WhatsApp webhook failures (24h)"
          value={`${data.webhook_failed_24h} / ${data.webhook_total_24h} (${webhookFailRate}%)`}
        />
        <Stat label="Signups (24h)" value={String(data.signups_24h)} />
        <Stat label="Orders created (24h)" value={String(data.orders_24h)} />
        <Stat label="Payments collected (24h)" value={String(data.payments_24h)} />
        <Stat label="Active stores" value={String(data.active_stores)} />
        <Stat label="Inactive stores" value={String(data.inactive_stores)} />
        <Stat
          label="Last security drift check"
          value={
            data.last_rls_check ? (data.last_rls_check.ok ? "Clean" : "Drift found") : "Never run"
          }
        />
      </div>
    </div>
  );
}
