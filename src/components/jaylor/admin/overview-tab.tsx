import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { SectionHeader } from "@/components/jaylor/section-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TierBadge } from "@/components/jaylor/tier-badge";
import { formatMoney, planCodeToTier } from "@/lib/jaylor";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import {
  Store,
  Wallet,
  Receipt,
  CalendarPlus,
  TrendingUp,
  Users2,
  ShoppingBag,
  UserCheck,
  Eye,
  Landmark,
} from "lucide-react";
import { compactMoney, rpcAdmin, Stat } from "@/components/jaylor/admin/shared";

// Fixed-order categorical marks, validated for lightness/chroma/CVD-separation/
// contrast against both chart surfaces -- see src/styles.css.
const VIZ_COLORS = [
  "var(--color-viz-1)",
  "var(--color-viz-2)",
  "var(--color-viz-3)",
  "var(--color-viz-4)",
  "var(--color-viz-5)",
];

type StoreRow = {
  id: string;
  name: string;
  slug: string;
  city: string | null;
  plan_code: string;
  effective_plan: string;
  trial_ends_at: string;
  is_active: boolean;
  created_at: string;
};

type Stats = {
  total_stores: number;
  new_stores_30d: number;
  trials_ending_7d: number;
  active_this_week: number;
  stores_by_plan: Record<string, number>;
  mrr_estimate: number;
};

type PlatformTotals = {
  total_clients: number;
  total_orders: number;
  total_users: number;
  total_visitors_30d: number;
  gmv_collected: number;
};

type LiveBoardStats = {
  active_stores: number;
  sales_30d: number;
  sales_today: number;
  avg_order_value_30d: number;
  new_stores_30d: number;
  stores_on_trial: number;
  stores_converted: number;
  stores_inactive: number;
};

type RevenuePoint = { day: string; amount: number };
type TopStore = { store_id: string; store_name: string; amount: number };

function LiveBoard({
  stats,
  stores,
}: {
  stats: Stats | undefined;
  stores: StoreRow[] | undefined;
}) {
  const { data: board, isLoading: boardLoading } = useQuery({
    queryKey: ["admin-live-board-stats"],
    queryFn: async () => {
      const { data, error } = await rpcAdmin("admin_live_board_stats", {});
      if (error) throw error;
      return data as unknown as LiveBoardStats;
    },
    refetchInterval: 60_000,
  });

  const { data: revenueSeries, isLoading: revenueLoading } = useQuery({
    queryKey: ["admin-revenue-series"],
    queryFn: async () => {
      const { data, error } = await rpcAdmin("admin_revenue_series", { p_days: 30 });
      if (error) throw error;
      return data as unknown as RevenuePoint[];
    },
  });

  const { data: topStores, isLoading: topStoresLoading } = useQuery({
    queryKey: ["admin-top-stores"],
    queryFn: async () => {
      const { data, error } = await rpcAdmin("admin_top_stores_by_revenue", {
        p_days: 30,
        p_limit: 5,
      });
      if (error) throw error;
      return data as unknown as TopStore[];
    },
  });

  const recentSignups = [...(stores ?? [])]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  const planEntries = Object.entries(stats?.stores_by_plan ?? {});
  const revenueChartData = (revenueSeries ?? []).map((p) => ({
    day: new Date(p.day).toLocaleDateString(undefined, { day: "numeric", month: "short" }),
    amount: p.amount,
  }));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SectionHeader
          eyebrow="At a glance"
          title="Live board"
          description="Last 30 days, refreshes every minute."
        />
        <Badge className="border-paid/40 bg-paid/10 text-paid">Live</Badge>
      </div>

      {boardLoading || !board ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Stat label="Active stores" value={String(board.active_stores)} icon={Store} />
          <Stat label="Sales, 30 days" value={formatMoney(board.sales_30d)} icon={TrendingUp} />
          <Stat
            label="Avg order value"
            value={formatMoney(board.avg_order_value_30d)}
            icon={Receipt}
          />
          <Stat label="Sales today" value={formatMoney(board.sales_today)} icon={Wallet} />
          <Stat
            label="New stores, 30 days"
            value={String(board.new_stores_30d)}
            icon={CalendarPlus}
          />
        </div>
      )}

      <div className="mt-4 grid gap-3 lg:grid-cols-3 [&>*]:min-w-0">
        <Card className="rounded-2xl">
          <CardContent className="p-5">
            <p className="font-medium">Top stores, last 30 days</p>
            {topStoresLoading ? (
              <div className="mt-3 space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-8 rounded-lg" />
                ))}
              </div>
            ) : !topStores || topStores.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No sales yet.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {topStores.map((s, i) => (
                  <Link
                    key={s.store_id}
                    to="/admin/stores/$storeId"
                    params={{ storeId: s.store_id }}
                    className="flex items-center justify-between gap-3 rounded-lg px-1 py-1 text-sm hover:bg-accent/40"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-accent text-xs text-muted-foreground">
                        {i + 1}
                      </span>
                      <span className="truncate">{s.store_name}</span>
                    </span>
                    <span className="figures shrink-0 text-paid">{formatMoney(s.amount)}</span>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl lg:col-span-2">
          <CardContent className="p-5">
            <p className="font-medium">Revenue, last 30 days</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Confirmed payments per day</p>
            {revenueLoading ? (
              <Skeleton className="mt-3 h-48 rounded-xl" />
            ) : (
              <ChartContainer
                config={{ amount: { label: "Revenue", color: "var(--color-viz-1)" } }}
                className="mt-3 h-48 w-full"
              >
                <AreaChart data={revenueChartData}>
                  <defs>
                    <linearGradient id="admin-revenue-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-amount)" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="var(--color-amount)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="day"
                    tickLine={false}
                    axisLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={48}
                    tickFormatter={(v: number) => compactMoney(v)}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="var(--color-amount)"
                    strokeWidth={2}
                    fill="url(#admin-revenue-fill)"
                  />
                </AreaChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-3 [&>*]:min-w-0">
        <Card className="rounded-2xl">
          <CardContent className="p-5">
            <p className="font-medium">Recent signups</p>
            {!stores ? (
              <div className="mt-3 space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-8 rounded-lg" />
                ))}
              </div>
            ) : recentSignups.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No signups yet.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {recentSignups.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-3 text-sm">
                    <span className="truncate">{s.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {new Date(s.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="p-5">
            <p className="font-medium">Store lifecycle</p>
            {!board ? (
              <Skeleton className="mt-3 h-24 rounded-xl" />
            ) : (
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">On trial</span>
                  <span className="figures">{board.stores_on_trial}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Converted to paid</span>
                  <span className="figures">{board.stores_converted}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Inactive</span>
                  <span className="figures">{board.stores_inactive}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="p-5">
            <p className="font-medium">Stores by plan</p>
            {!stats || planEntries.length === 0 ? (
              <Skeleton className="mt-3 h-24 rounded-xl" />
            ) : (
              <div className="mt-2 flex items-center gap-4">
                <ChartContainer config={{}} className="aspect-square h-28 w-28 shrink-0">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                    <Pie
                      data={planEntries.map(([plan, count]) => ({ name: plan, value: count }))}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="60%"
                      outerRadius="100%"
                      strokeWidth={2}
                    >
                      {planEntries.map(([plan], i) => (
                        <Cell key={plan} fill={VIZ_COLORS[i % VIZ_COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
                <div className="space-y-1.5 text-sm">
                  {planEntries.map(([plan, count], i) => (
                    <div key={plan} className="flex items-center gap-2">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: VIZ_COLORS[i % VIZ_COLORS.length] }}
                      />
                      <span className="text-muted-foreground">{planCodeToTier(plan)}</span>
                      <span className="figures ml-auto font-medium">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function OverviewTab() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_platform_stats");
      if (error) throw error;
      return data as unknown as Stats;
    },
  });

  const { data: totals, isLoading: totalsLoading } = useQuery({
    queryKey: ["admin-platform-totals"],
    queryFn: async () => {
      const { data, error } = await rpcAdmin("admin_platform_totals", {});
      if (error) throw error;
      return data as unknown as PlatformTotals;
    },
  });

  const { data: stores, isLoading: storesLoading } = useQuery({
    queryKey: ["admin-stores"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_list_stores");
      if (error) throw error;
      return data as unknown as StoreRow[];
    },
  });

  return (
    <div className="space-y-10">
      <LiveBoard stats={stats} stores={stores} />

      <section>
        <SectionHeader eyebrow="Growth" title="Growth and plans" />
        {statsLoading ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-2xl" />
            ))}
          </div>
        ) : (
          stats && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Total stores" value={String(stats.total_stores)} icon={Store} />
              <Stat
                label="New in 30 days"
                value={String(stats.new_stores_30d)}
                icon={CalendarPlus}
              />
              <Stat
                label="Trials ending in 7 days"
                value={String(stats.trials_ending_7d)}
                icon={TrendingUp}
              />
              <Stat
                label="Active this week"
                value={String(stats.active_this_week)}
                icon={UserCheck}
              />
              <Stat label="Estimated MRR" value={formatMoney(stats.mrr_estimate)} icon={Landmark} />
              {Object.entries(stats.stores_by_plan).map(([plan, count]) => (
                <Stat
                  key={plan}
                  label={`On ${planCodeToTier(plan)}`}
                  value={String(count)}
                  icon={ShoppingBag}
                />
              ))}
            </div>
          )
        )}
      </section>

      <section>
        <SectionHeader eyebrow="Platform" title="All-time totals" />
        {totalsLoading ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-2xl" />
            ))}
          </div>
        ) : (
          totals && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Total clients" value={String(totals.total_clients)} icon={Users2} />
              <Stat label="Total orders" value={String(totals.total_orders)} icon={ShoppingBag} />
              <Stat label="Registered users" value={String(totals.total_users)} icon={UserCheck} />
              <Stat
                label="Visitors (30 days)"
                value={String(totals.total_visitors_30d)}
                icon={Eye}
              />
              <Stat
                label="Collected all-time"
                value={formatMoney(totals.gmv_collected)}
                icon={Wallet}
              />
            </div>
          )
        )}
      </section>

      <section>
        <div className="flex items-center justify-between gap-2">
          <SectionHeader eyebrow="Directory" title="All stores" />
          {stores && (
            <Badge variant="outline" className="shrink-0">
              {stores.length}
            </Badge>
          )}
        </div>
        <Card className="mt-4 rounded-2xl">
          <CardContent className="p-2">
            {storesLoading ? (
              <div className="space-y-2 p-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 rounded-xl" />
                ))}
              </div>
            ) : !stores || stores.length === 0 ? (
              <p className="p-3 text-sm text-muted-foreground">No stores yet.</p>
            ) : (
              <div className="space-y-1">
                {stores.map((store) => (
                  <Link
                    key={store.id}
                    to="/admin/stores/$storeId"
                    params={{ storeId: store.id }}
                    className="flex items-center justify-between gap-3 rounded-xl p-3 transition-colors hover:bg-accent/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{store.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        jaylor.ng/{store.slug} {store.city ? `· ${store.city}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <TierBadge tier={planCodeToTier(store.effective_plan)} />
                      {!store.is_active && <Badge variant="outline">Inactive</Badge>}
                      <span className="text-xs text-muted-foreground">
                        {new Date(store.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
