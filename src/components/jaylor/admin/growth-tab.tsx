import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { formatMoney } from "@/lib/jaylor";
import { rpcAdmin } from "@/components/jaylor/admin/shared";

// Same validated categorical ramp as overview-tab.tsx (VIZ_COLORS) -- reused
// here as a single sequential hue for the funnel, since a funnel is one
// entity's magnitude across an ordered sequence, not several categories.
const FUNNEL_COLOR = "var(--color-viz-1)";

type GrowthMetrics = {
  mrr: number;
  mrr_excluded_plan_count: number;
  mrr_paying_store_count: number;
  payments_this_month: number;
  total_prospects: number;
  converted_prospects: number;
  conversion_rate: number | null;
  new_prospects_this_month: number;
  new_customers_this_month: number;
  cac: { insufficient_data: true; reason: string };
};

type FunnelCounts = Partial<Record<string, number>>;

type ChannelRow = {
  channel: string;
  total: number;
  converted: number;
  lost: number;
};

type SalesPerformanceRow = {
  user_id: string;
  email: string | null;
  full_name: string | null;
  role: string;
  assigned_total: number;
  assigned_open: number;
  converted: number;
  lost: number;
  avg_days_to_convert: number | null;
  activities_last_30d: number;
};

const FUNNEL_STAGES: { key: string; label: string }[] = [
  { key: "identified", label: "Identified" },
  { key: "contacted", label: "Contacted" },
  { key: "demonstrated", label: "Demonstrated" },
  { key: "onboarding", label: "Onboarding" },
  { key: "activated", label: "Activated" },
  { key: "converted", label: "Converted" },
];

const ROLE_LABELS: Record<string, string> = {
  growth_admin: "Growth Admin",
  sales_rep: "Sales Representative",
  customer_success: "Customer Success Representative",
};

function memberName(row: SalesPerformanceRow) {
  return row.full_name || row.email || row.user_id;
}

export function GrowthTab() {
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["admin-growth-metrics"],
    queryFn: async () => {
      const { data, error } = await rpcAdmin("admin_growth_metrics", {});
      if (error) throw error;
      return data as unknown as GrowthMetrics;
    },
  });

  const { data: funnel, isLoading: funnelLoading } = useQuery({
    queryKey: ["admin-acquisition-funnel"],
    queryFn: async () => {
      const { data, error } = await rpcAdmin("admin_acquisition_funnel", {});
      if (error) throw error;
      return data as unknown as FunnelCounts;
    },
  });

  const { data: channels, isLoading: channelsLoading } = useQuery({
    queryKey: ["admin-acquisition-channels"],
    queryFn: async () => {
      const { data, error } = await rpcAdmin("admin_acquisition_channels", {});
      if (error) throw error;
      return data as unknown as ChannelRow[];
    },
  });

  const { data: performance, isLoading: performanceLoading } = useQuery({
    queryKey: ["admin-sales-performance"],
    queryFn: async () => {
      const { data, error } = await rpcAdmin("admin_sales_performance", {});
      if (error) throw error;
      return data as unknown as SalesPerformanceRow[];
    },
  });

  const lostCount = funnel?.["lost"] ?? 0;
  const funnelMax = useMemo(
    () => Math.max(1, ...FUNNEL_STAGES.map((s) => funnel?.[s.key] ?? 0)),
    [funnel],
  );

  const isLoading = metricsLoading || funnelLoading || channelsLoading || performanceLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    );
  }

  const metricTiles = metrics
    ? [
        {
          label: "MRR",
          value: formatMoney(metrics.mrr),
          detail: `From ${metrics.mrr_paying_store_count} paying store${metrics.mrr_paying_store_count === 1 ? "" : "s"}, normalized to a monthly figure${metrics.mrr_excluded_plan_count > 0 ? ` -- ${metrics.mrr_excluded_plan_count} store${metrics.mrr_excluded_plan_count === 1 ? "" : "s"} excluded: plan pricing not set` : ""}`,
        },
        {
          label: "Payments this month",
          value: formatMoney(metrics.payments_this_month),
          detail: "Successful subscription charges, this calendar month",
        },
        {
          label: "Conversion rate",
          value: metrics.conversion_rate === null ? "No data yet" : `${metrics.conversion_rate}%`,
          detail: `${metrics.converted_prospects} of ${metrics.total_prospects} prospects converted`,
        },
        {
          label: "New prospects this month",
          value: String(metrics.new_prospects_this_month),
          detail: "Created this calendar month",
        },
        {
          label: "New customers this month",
          value: String(metrics.new_customers_this_month),
          detail: "Converted this calendar month",
        },
      ]
    : [];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl">Growth metrics</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {metricTiles.map((tile) => (
            <Card key={tile.label} className="rounded-2xl">
              <CardContent className="p-5">
                <p className="text-sm font-medium">{tile.label}</p>
                <p className="figures mt-3 text-2xl font-semibold">{tile.value}</p>
                <p className="mt-2 text-xs text-muted-foreground">{tile.detail}</p>
              </CardContent>
            </Card>
          ))}

          {metrics && (
            <Card className="rounded-2xl">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium">CAC</p>
                  <Badge variant="outline">Insufficient data</Badge>
                </div>
                <p className="figures mt-3 text-2xl font-semibold">--</p>
                <p className="mt-2 text-xs text-muted-foreground">{metrics.cac.reason}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <div>
        <h2 className="text-xl">Acquisition funnel</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Prospects currently at each pipeline stage
        </p>
        <Card className="mt-3 rounded-2xl">
          <CardContent className="space-y-3 p-5">
            {FUNNEL_STAGES.map((stage) => {
              const count = funnel?.[stage.key] ?? 0;
              const widthPct = Math.round((count / funnelMax) * 100);
              return (
                <div key={stage.key} className="flex items-center gap-3">
                  <span className="w-28 shrink-0 text-sm text-muted-foreground">{stage.label}</span>
                  <div className="h-6 flex-1 overflow-hidden rounded-full bg-accent/40">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(widthPct, count > 0 ? 4 : 0)}%`,
                        backgroundColor: FUNNEL_COLOR,
                      }}
                    />
                  </div>
                  <span className="figures w-10 shrink-0 text-right text-sm font-medium">
                    {count}
                  </span>
                </div>
              );
            })}
            <div className="flex items-center justify-between border-t border-border pt-3 text-sm">
              <span className="text-muted-foreground">Lost (terminal, any stage)</span>
              <Badge variant="outline">{lostCount}</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-xl">Acquisition channels</h2>
        {!channels || channels.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No prospects recorded yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-2xl border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Channel</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Converted</TableHead>
                  <TableHead className="text-right">Lost</TableHead>
                  <TableHead className="text-right">Conversion</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {channels.map((row) => (
                  <TableRow key={row.channel}>
                    <TableCell className="font-medium">{row.channel}</TableCell>
                    <TableCell className="figures text-right">{row.total}</TableCell>
                    <TableCell className="figures text-right">{row.converted}</TableCell>
                    <TableCell className="figures text-right">{row.lost}</TableCell>
                    <TableCell className="figures text-right">
                      {row.total > 0 ? `${Math.round((row.converted / row.total) * 100)}%` : "--"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <div>
        <h2 className="text-xl">Sales performance</h2>
        {!performance || performance.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            No sales, customer success, or growth staff on the team yet.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-2xl border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rep</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Assigned (open/total)</TableHead>
                  <TableHead className="text-right">Converted</TableHead>
                  <TableHead className="text-right">Lost</TableHead>
                  <TableHead className="text-right">Avg. days to convert</TableHead>
                  <TableHead className="text-right">Activities (30d)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {performance.map((row) => (
                  <TableRow key={row.user_id}>
                    <TableCell className="font-medium">{memberName(row)}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {ROLE_LABELS[row.role] ?? row.role}
                    </TableCell>
                    <TableCell className="figures text-right">
                      {row.assigned_open}/{row.assigned_total}
                    </TableCell>
                    <TableCell className="figures text-right">{row.converted}</TableCell>
                    <TableCell className="figures text-right">{row.lost}</TableCell>
                    <TableCell className="figures text-right">
                      {row.avg_days_to_convert === null ? "--" : row.avg_days_to_convert}
                    </TableCell>
                    <TableCell className="figures text-right">{row.activities_last_30d}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
