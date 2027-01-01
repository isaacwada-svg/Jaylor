import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney, planCodeToTier } from "@/lib/jaylor";
import { rpcAdmin } from "@/components/jaylor/admin/shared";

type BillingEvent =
  | {
      kind: "payment";
      store_id: string;
      store_name: string;
      plan_code: string;
      amount: number;
      status: string;
      reference: string | null;
      event_at: string;
    }
  | {
      kind: "plan_change";
      store_id: string;
      store_name: string;
      from_plan: string | null;
      to_plan: string;
      event_at: string;
    };

export function BillingTab() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-billing-history"],
    queryFn: async () => {
      const { data, error } = await rpcAdmin("admin_billing_history", {
        p_store_id: null,
        p_limit: 200,
      });
      if (error) throw error;
      return data as unknown as BillingEvent[];
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-14 rounded-xl" />
        ))}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No subscription payments or plan changes yet.</p>
    );
  }

  return (
    <div className="space-y-2">
      {data.map((event, i) => (
        <div
          key={i}
          className="flex items-center justify-between rounded-xl border border-border p-3 text-sm"
        >
          <div>
            <p className="font-medium">
              {event.kind === "payment"
                ? `${event.store_name} paid for ${planCodeToTier(event.plan_code)}`
                : `${event.store_name} moved ${event.from_plan ? `from ${planCodeToTier(event.from_plan)} ` : ""}to ${planCodeToTier(event.to_plan)}`}
            </p>
            <p className="text-xs text-muted-foreground">
              {event.kind === "payment"
                ? `${formatMoney(event.amount)} · ${event.status}${event.reference ? ` · ${event.reference}` : ""}`
                : "Plan change"}
            </p>
          </div>
          <span className="shrink-0 text-xs text-muted-foreground">
            {new Date(event.event_at).toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}
