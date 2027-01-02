import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { rpcAdmin } from "@/components/jaylor/admin/shared";

type RecentErrors = {
  since: string;
  function_errors: { id: string; message: string; status: number; created_at: string }[];
  webhook_errors: { id: string; event: string; processing_error: string; received_at: string }[];
};

export function ErrorsTab() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-recent-errors"],
    queryFn: async () => {
      const { data, error } = await rpcAdmin("admin_recent_errors", { p_hours: 24 });
      if (error) throw error;
      return data as unknown as RecentErrors;
    },
    refetchInterval: 60_000,
  });

  if (isLoading || !data) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-14 rounded-xl" />
        ))}
      </div>
    );
  }

  const noErrors = data.function_errors.length === 0 && data.webhook_errors.length === 0;

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Server-side (5xx) errors from edge functions, and failed WhatsApp webhook deliveries, in the
        last 24 hours. Edge function errors are only captured going forward from when this shipped —
        nothing before that is recorded.
      </p>
      {noErrors ? (
        <p className="text-sm text-muted-foreground">No incidents in the last 24 hours.</p>
      ) : (
        <>
          {data.function_errors.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground">
                Edge function errors ({data.function_errors.length})
              </p>
              <div className="space-y-2">
                {data.function_errors.map((e) => (
                  <div
                    key={e.id}
                    className="rounded-xl border border-owed/40 bg-owed/5 p-3 text-sm"
                  >
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="border-owed/40 text-owed">
                        {e.status}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(e.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1">{e.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {data.webhook_errors.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground">
                WhatsApp webhook failures ({data.webhook_errors.length})
              </p>
              <div className="space-y-2">
                {data.webhook_errors.map((w) => (
                  <div
                    key={w.id}
                    className="rounded-xl border border-owed/40 bg-owed/5 p-3 text-sm"
                  >
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="border-owed/40 text-owed">
                        {w.event}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(w.received_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1">{w.processing_error}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
