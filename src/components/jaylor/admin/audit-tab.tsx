import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { rpcAdmin } from "@/components/jaylor/admin/shared";

type AuditRow = {
  id: string;
  store_id: string | null;
  store_name: string | null;
  actor_id: string | null;
  actor_name: string | null;
  action: string;
  entity: string | null;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
};

export function AuditTab() {
  const { data: logs, isLoading } = useQuery({
    queryKey: ["admin-audit-logs"],
    queryFn: async () => {
      const { data, error } = await rpcAdmin("admin_list_audit_logs", { p_limit: 200 });
      if (error) throw error;
      return data as unknown as AuditRow[];
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-12 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {(logs ?? []).length === 0 ? (
        <p className="text-sm text-muted-foreground">No audit events yet.</p>
      ) : (
        (logs ?? []).map((log) => (
          <div key={log.id} className="rounded-xl border border-border p-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-medium">{log.action}</span>
              <span className="text-xs text-muted-foreground">
                {new Date(log.created_at).toLocaleString()}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {log.actor_name ?? "System"}
              {log.store_name ? ` · ${log.store_name}` : ""}
              {log.entity ? ` · ${log.entity}` : ""}
            </p>
          </div>
        ))
      )}
    </div>
  );
}
