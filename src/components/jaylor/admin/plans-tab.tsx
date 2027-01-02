import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatMoney } from "@/lib/jaylor";
import { FEATURE_LABELS } from "@/lib/feature-keys";
import { getErrorMessage } from "@/lib/utils";
import { rpcAdmin } from "@/components/jaylor/admin/shared";

type PlanRow = {
  code: string;
  name: string;
  currency: string;
  price_monthly: number | null;
  price_quarterly: number | null;
  limits: Json;
  features: Json;
  sort_order: number;
};

// Boolean feature flags live in plans.limits (and, for a few older ones,
// plans.features) alongside the numeric usage limits FEATURE_LABELS
// already documents -- this extends that same label map rather than
// duplicating it, so every key the Plans tab might ever see has a readable
// label instead of a raw snake_case key.
const PLAN_FEATURE_LABELS: Record<string, string> = {
  quotations: "Quotations",
  group_events: "Group events (aso-ebi)",
  consultations: "Consultations",
  digests: "Daily/weekly digests",
  receipt_logo: "Receipt logo on receipts",
  on_time_badge: "On-time badge",
  capacity_planning: "Capacity planning",
  job_board: "Staff job board",
  contracts: "Contracts (single payer)",
  payroll: "Staff payroll",
  inventory: "Materials inventory",
  health_report: "Business health report",
  multi_currency: "Multiple currencies",
};

function humanizePlanKey(key: string) {
  return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function planKeyLabel(key: string) {
  return FEATURE_LABELS[key] ?? PLAN_FEATURE_LABELS[key] ?? humanizePlanKey(key);
}

// plans.limits/plans.features are each a flat jsonb object in practice, but
// typed as the general Json union -- guard against null/array/primitive
// before treating one as a record, so an unexpected shape renders as "no
// keys" instead of throwing.
function planJsonEntries(value: Json): [string, Json][] {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return Object.entries(value as Record<string, Json>);
  }
  return [];
}

function PlanKeyValue({ value }: { value: Json }) {
  if (typeof value === "boolean") {
    return (
      <span className={value ? "text-paid" : "text-muted-foreground"}>
        {value ? "Included" : "Not included"}
      </span>
    );
  }
  if (value === null) {
    return <span>Unlimited</span>;
  }
  return <span>{String(value)}</span>;
}

export function PlansTab({ readOnly }: { readOnly: boolean }) {
  const queryClient = useQueryClient();
  const [editingPlan, setEditingPlan] = useState<PlanRow | null>(null);
  const [priceMonthly, setPriceMonthly] = useState("");
  const [priceQuarterly, setPriceQuarterly] = useState("");
  const [busy, setBusy] = useState(false);

  const {
    data: plans,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["admin-plans"],
    queryFn: async () => {
      const { data, error } = await supabase.from("plans").select("*").order("sort_order");
      if (error) throw error;
      return data as unknown as PlanRow[];
    },
  });

  function openEdit(plan: PlanRow) {
    setEditingPlan(plan);
    setPriceMonthly(plan.price_monthly != null ? String(plan.price_monthly) : "");
    setPriceQuarterly(plan.price_quarterly != null ? String(plan.price_quarterly) : "");
  }

  async function savePlan() {
    if (!editingPlan) return;
    setBusy(true);
    try {
      const { error } = await rpcAdmin("admin_update_plan", {
        p_code: editingPlan.code,
        p_name: editingPlan.name,
        p_price_monthly: priceMonthly.trim() ? Number(priceMonthly) : null,
        p_price_quarterly: priceQuarterly.trim() ? Number(priceQuarterly) : null,
        p_limits: editingPlan.limits,
        p_features: editingPlan.features,
      });
      if (error) throw error;
      toast.success("Plan updated");
      setEditingPlan(null);
      queryClient.invalidateQueries({ queryKey: ["admin-plans"] });
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update this plan"));
    } finally {
      setBusy(false);
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-owed/40 bg-owed/5 p-4 text-sm">
        <p className="font-medium text-owed">Could not load plans</p>
        <p className="mt-1 text-muted-foreground">
          {getErrorMessage(error, "Something went wrong loading plans.")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {(plans ?? []).length === 0 ? (
        <p className="text-sm text-muted-foreground">No plans configured yet.</p>
      ) : (
        (plans ?? []).map((plan) => {
          const entries = (() => {
            const seen = new Map<string, Json>();
            for (const [key, value] of [
              ...planJsonEntries(plan.limits),
              ...planJsonEntries(plan.features),
            ]) {
              if (!seen.has(key)) seen.set(key, value);
            }
            return Array.from(seen.entries());
          })();

          return (
            <div key={plan.code} className="rounded-xl border border-border p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{plan.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {plan.price_monthly ? `${formatMoney(plan.price_monthly)}/mo` : "—"}
                    {plan.price_quarterly ? ` · ${formatMoney(plan.price_quarterly)}/quarter` : ""}
                  </p>
                </div>
                {!readOnly && (
                  <Button size="sm" variant="outline" onClick={() => openEdit(plan)}>
                    Edit
                  </Button>
                )}
              </div>

              {entries.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border/60 pt-3 sm:grid-cols-3 lg:grid-cols-4">
                  {entries.map(([key, value]) => (
                    <div
                      key={key}
                      className="rounded-lg border border-border/60 bg-muted/30 px-2.5 py-1.5 text-xs"
                    >
                      <p className="line-clamp-2 text-muted-foreground">{planKeyLabel(key)}</p>
                      <p className="mt-0.5 font-medium">
                        <PlanKeyValue value={value} />
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })
      )}

      <Dialog open={!!editingPlan} onOpenChange={(open) => !open && setEditingPlan(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit {editingPlan?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="plan-monthly">Monthly price (₦)</Label>
              <Input
                id="plan-monthly"
                type="number"
                value={priceMonthly}
                onChange={(e) => setPriceMonthly(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="plan-quarterly">Quarterly price (₦)</Label>
              <Input
                id="plan-quarterly"
                type="number"
                value={priceQuarterly}
                onChange={(e) => setPriceQuarterly(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingPlan(null)}>
              Cancel
            </Button>
            <Button onClick={savePlan} disabled={busy}>
              {busy ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
