import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/jaylor";
import { rpcAdmin } from "@/components/jaylor/admin/shared";

type SearchResults = {
  stores: { id: string; name: string; slug: string; city: string | null }[];
  clients: {
    id: string;
    full_name: string;
    phone: string;
    store_id: string;
    store_name: string;
  }[];
  orders: {
    id: string;
    number: string;
    garment_type: string;
    store_id: string;
    store_name: string;
    created_at: string;
  }[];
  payments: {
    id: string;
    amount: number;
    reference: string | null;
    store_id: string;
    store_name: string;
    paid_at: string;
  }[];
};

function SearchSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground">
        {title}
      </p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

export function SearchTab() {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["admin-search", submitted],
    enabled: submitted.trim().length >= 2,
    queryFn: async () => {
      const { data, error } = await rpcAdmin("admin_search", { p_query: submitted.trim() });
      if (error) throw error;
      return data as unknown as SearchResults;
    },
  });

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitted(query);
  }

  const hasResults =
    !!data &&
    (data.stores.length > 0 ||
      data.clients.length > 0 ||
      data.orders.length > 0 ||
      data.payments.length > 0);

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="flex gap-2">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Shop name, client name/phone, order number, or payment reference"
        />
        <Button type="submit" disabled={query.trim().length < 2}>
          Search
        </Button>
      </form>

      {isLoading || isFetching ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-14 rounded-xl" />
          ))}
        </div>
      ) : submitted.trim().length < 2 ? (
        <p className="text-sm text-muted-foreground">Enter at least 2 characters to search.</p>
      ) : !hasResults ? (
        <p className="text-sm text-muted-foreground">
          No matches across stores, clients, orders or payments.
        </p>
      ) : (
        <div className="space-y-6">
          {data!.stores.length > 0 && (
            <SearchSection title="Stores">
              {data!.stores.map((s) => (
                <Link
                  key={s.id}
                  to="/admin/stores/$storeId"
                  params={{ storeId: s.id }}
                  className="flex items-center justify-between rounded-xl border border-border p-3 hover:bg-accent/40"
                >
                  <span className="font-medium">{s.name}</span>
                  <span className="text-xs text-muted-foreground">
                    jaylor.ng/{s.slug} {s.city ? `· ${s.city}` : ""}
                  </span>
                </Link>
              ))}
            </SearchSection>
          )}
          {data!.clients.length > 0 && (
            <SearchSection title="Clients">
              {data!.clients.map((c) => (
                <Link
                  key={c.id}
                  to="/admin/stores/$storeId"
                  params={{ storeId: c.store_id }}
                  className="flex items-center justify-between rounded-xl border border-border p-3 hover:bg-accent/40"
                >
                  <span className="font-medium">{c.full_name}</span>
                  <span className="text-xs text-muted-foreground">
                    {c.phone} · {c.store_name}
                  </span>
                </Link>
              ))}
            </SearchSection>
          )}
          {data!.orders.length > 0 && (
            <SearchSection title="Orders">
              {data!.orders.map((o) => (
                <Link
                  key={o.id}
                  to="/admin/stores/$storeId"
                  params={{ storeId: o.store_id }}
                  className="flex items-center justify-between rounded-xl border border-border p-3 hover:bg-accent/40"
                >
                  <span className="font-medium">
                    {o.number} · {o.garment_type}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {o.store_name} · {new Date(o.created_at).toLocaleDateString()}
                  </span>
                </Link>
              ))}
            </SearchSection>
          )}
          {data!.payments.length > 0 && (
            <SearchSection title="Payments">
              {data!.payments.map((p) => (
                <Link
                  key={p.id}
                  to="/admin/stores/$storeId"
                  params={{ storeId: p.store_id }}
                  className="flex items-center justify-between rounded-xl border border-border p-3 hover:bg-accent/40"
                >
                  <span className="font-medium">{formatMoney(p.amount)}</span>
                  <span className="text-xs text-muted-foreground">
                    {p.reference ?? "—"} · {p.store_name}
                  </span>
                </Link>
              ))}
            </SearchSection>
          )}
        </div>
      )}
    </div>
  );
}
