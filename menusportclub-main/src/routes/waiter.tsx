import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useI18n, formatFRW } from "@/lib/i18n";
import { StaffAuthGate } from "@/components/StaffAuthGate";
import { StaffShell, AccessDenied } from "@/components/StaffShell";
import { StatusBadge } from "@/components/StatusBadge";
import { ReceiptButton } from "@/components/ReceiptButton";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConciergeBell, Hash, Users, MapPin, ChevronRight, Loader2, Inbox } from "lucide-react";
import { notify } from "@/lib/notify";
import { toast } from "sonner";

export const Route = createFileRoute("/waiter")({
  head: () => ({ meta: [{ title: "Waiter — nsportclub" }] }),
  component: WaiterPage,
});

interface Order {
  id: string;
  table_number: number;
  people_count: number;
  location: string;
  client_name: string | null;
  status: "pending" | "confirmed" | "preparing" | "finished" | "served" | "cancelled";
  total_amount: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}
interface OrderItem {
  id: string;
  order_id: string;
  item_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

function WaiterPage() {
  const { user, hasRole, loading } = useAuth();

  if (loading)
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );

  if (!user)
    return (
      <StaffAuthGate
        systemTitle="Waiter System"
        systemIcon={ConciergeBell}
        description="Manage incoming orders and serve tables"
      />
    );

  const allowed = hasRole("waiter") || hasRole("admin");
  return (
    <StaffShell title="Waiter" icon={ConciergeBell} email={user.email}>
      {!allowed ? <AccessDenied /> : <WaiterDashboard />}
    </StaffShell>
  );
}

function WaiterDashboard() {
  const { t } = useI18n();
  const [orders, setOrders] = useState<Order[]>([]);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const knownIds = useRef<Set<string>>(new Set());
  const initial = useRef(true);

  const refresh = async () => {
    const { data: o } = await supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(200);
    const { data: it } = await supabase.from("order_items").select("*").order("created_at", { ascending: true });
    setOrders((o ?? []) as Order[]);
    setItems((it ?? []) as OrderItem[]);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
    const ch = supabase
      .channel("waiter-orders")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, (payload) => {
        const o = payload.new as Order;
        setOrders((prev) => [o, ...prev]);
        if (!initial.current) {
          notify("new");
          toast.success(t("newOrder"), { description: `Table ${o.table_number} • ${o.location}` });
        }
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "orders" }, (payload) => {
        const o = payload.new as Order;
        setOrders((prev) => prev.map((x) => (x.id === o.id ? o : x)));
        notify("update");
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "order_items" }, (payload) => {
        const it = payload.new as OrderItem;
        setItems((prev) => (prev.some((x) => x.id === it.id) ? prev : [...prev, it]));
      })
      .subscribe();

    const tmo = setTimeout(() => (initial.current = false), 1500);
    return () => {
      clearTimeout(tmo);
      supabase.removeChannel(ch);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const itemsFor = (id: string) => items.filter((x) => x.order_id === id);
  const live = orders.filter((o) => o.status !== "served" && o.status !== "cancelled");
  const history = orders.filter((o) => o.status === "served" || o.status === "cancelled");

  const setStatus = async (id: string, status: Order["status"]) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) toast.error(error.message);
    else toast.success(`→ ${status}`);
  };

  if (loading)
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );

  return (
    <Tabs defaultValue="live">
      <TabsList className="grid w-full max-w-sm grid-cols-2">
        <TabsTrigger value="live" className="gap-1.5">
          {t("liveOrders")}
          <span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs font-black text-primary">{live.length}</span>
        </TabsTrigger>
        <TabsTrigger value="history">{t("history")}</TabsTrigger>
      </TabsList>

      <TabsContent value="live" className="mt-4">
        {live.length === 0 ? (
          <Empty label={t("noOrders")} />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {live.map((o, i) => (
              <OrderCard
                key={o.id}
                order={o}
                items={itemsFor(o.id)}
                actions={
                  <div className="flex flex-wrap gap-2">
                    {o.status === "pending" && (
                      <Button
                        size="sm"
                        onClick={() => setStatus(o.id, "confirmed")}
                        className="gap-1 gradient-primary text-primary-foreground shadow-glow"
                      >
                        {t("confirmOrder")} <ChevronRight className="h-4 w-4" />
                      </Button>
                    )}
                    {o.status === "finished" && (
                      <Button size="sm" onClick={() => setStatus(o.id, "served")} variant="outline">
                        {t("markServed")}
                      </Button>
                    )}
                    {(o.status === "confirmed" || o.status === "preparing") && (
                      <span className="text-xs text-muted-foreground">Awaiting kitchen…</span>
                    )}
                    <ReceiptButton order={o} items={itemsFor(o.id)} />
                  </div>
                }
                animationDelay={i * 60}
              />
            ))}
          </div>
        )}
      </TabsContent>

      <TabsContent value="history" className="mt-4">
        {history.length === 0 ? (
          <Empty label={t("noHistory")} />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {history.map((o, i) => (
              <OrderCard
                key={o.id}
                order={o}
                items={itemsFor(o.id)}
                actions={<ReceiptButton order={o} items={itemsFor(o.id)} />}
                animationDelay={i * 40}
              />
            ))}
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}

function Empty({ label }: { label: string }) {
  return (
    <div className="mt-6 rounded-2xl border border-dashed border-border p-12 text-center">
      <Inbox className="mx-auto h-10 w-10 text-muted-foreground" />
      <p className="mt-3 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

function OrderCard({
  order,
  items,
  actions,
  animationDelay = 0,
}: {
  order: Order;
  items: OrderItem[];
  actions: React.ReactNode;
  animationDelay?: number;
}) {
  const { t } = useI18n();
  const time = new Date(order.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return (
    <article
      className="overflow-hidden rounded-2xl border border-border gradient-card shadow-card animate-slide-up"
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary/15 px-2 py-1 text-sm font-black text-primary">
            <Hash className="h-3.5 w-3.5" /> {order.table_number}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="h-3.5 w-3.5" /> {order.people_count}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" /> {order.location}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] tabular-nums text-muted-foreground">{time}</span>
          <StatusBadge status={order.status}>{t(order.status as never)}</StatusBadge>
        </div>
      </header>
      <ul className="divide-y divide-border">
        {items.map((i) => (
          <li key={i.id} className="flex items-center justify-between gap-2 px-4 py-2 text-sm">
            <span>
              <span className="font-bold text-primary">{i.quantity}×</span> {i.item_name}
            </span>
            <span className="tabular-nums text-muted-foreground">{formatFRW(Number(i.subtotal))}</span>
          </li>
        ))}
      </ul>
      {order.notes && (
        <p className="border-t border-border bg-muted/40 px-4 py-2 text-xs italic text-muted-foreground">
          📝 {order.notes}
        </p>
      )}
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border p-4">
        <span className="text-lg font-black text-gradient">{formatFRW(Number(order.total_amount))}</span>
        <div className="flex flex-wrap gap-2">{actions}</div>
      </footer>
    </article>
  );
}
