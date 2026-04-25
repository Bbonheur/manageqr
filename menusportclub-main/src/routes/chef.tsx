import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useI18n, formatFRW } from "@/lib/i18n";
import { StaffAuthGate } from "@/components/StaffAuthGate";
import { StaffShell, AccessDenied } from "@/components/StaffShell";
import { StatusBadge } from "@/components/StatusBadge";
import { resolveMenuImage } from "@/lib/menuImages";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChefHat, Hash, MapPin, Loader2, Inbox, Flame, CheckCircle2 } from "lucide-react";
import { notify } from "@/lib/notify";
import { toast } from "sonner";

export const Route = createFileRoute("/chef")({
  head: () => ({ meta: [{ title: "Kitchen — nsportclub" }] }),
  component: ChefPage,
});

interface Order {
  id: string;
  table_number: number;
  location: string;
  status: "pending" | "confirmed" | "preparing" | "finished" | "served" | "cancelled";
  total_amount: number;
  notes: string | null;
  created_at: string;
}
interface OrderItem {
  id: string;
  order_id: string;
  item_name: string;
  quantity: number;
  subtotal: number;
}
interface MenuItem {
  id: string;
  name: string;
  category: "food" | "drinks" | "wines" | "beers";
  image_url: string | null;
  available: boolean;
  price: number;
}

function ChefPage() {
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
        systemTitle="Chef System"
        systemIcon={ChefHat}
        description="Manage kitchen orders and item availability"
      />
    );

  const allowed = hasRole("chef") || hasRole("admin");
  return (
    <StaffShell title="Kitchen" icon={ChefHat} email={user.email}>
      {!allowed ? <AccessDenied /> : <ChefDashboard />}
    </StaffShell>
  );
}

function ChefDashboard() {
  const { t } = useI18n();
  const [orders, setOrders] = useState<Order[]>([]);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const initial = useRef(true);

  const load = async () => {
    const { data: o } = await supabase
      .from("orders")
      .select("*")
      .in("status", ["confirmed", "preparing"])
      .order("created_at", { ascending: true });
    const { data: it } = await supabase.from("order_items").select("*");
    const { data: m } = await supabase.from("menu_items").select("*").order("category");
    setOrders((o ?? []) as Order[]);
    setItems((it ?? []) as OrderItem[]);
    setMenu((m ?? []) as MenuItem[]);
    setLoading(false);
  };

  useEffect(() => {
    load();
    const ch = supabase
      .channel("chef-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, (p) => {
        const o = p.new as Order;
        const old = p.old as { id?: string } | undefined;
        setOrders((prev) => {
          // Remove if not in our queue states
          if (p.eventType === "DELETE") return prev.filter((x) => x.id !== old?.id);
          const inQueue = o.status === "confirmed" || o.status === "preparing";
          const exists = prev.some((x) => x.id === o.id);
          if (!inQueue) return prev.filter((x) => x.id !== o.id);
          if (exists) return prev.map((x) => (x.id === o.id ? o : x));
          return [...prev, o].sort((a, b) => a.created_at.localeCompare(b.created_at));
        });
        if (!initial.current && p.eventType !== "DELETE") {
          if ((o.status === "confirmed" && p.eventType === "UPDATE") || p.eventType === "INSERT") {
            notify("new");
            toast.success(t("newOrder"), { description: `Table ${o.table_number}` });
          }
        }
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "order_items" }, () => {
        supabase.from("order_items").select("*").then(({ data }) => setItems((data ?? []) as OrderItem[]));
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "menu_items" }, (p) => {
        if (p.eventType === "UPDATE") {
          const m = p.new as MenuItem;
          setMenu((prev) => prev.map((x) => (x.id === m.id ? m : x)));
        }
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
  const setStatus = async (id: string, status: Order["status"]) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) toast.error(error.message);
  };
  const toggleAvail = async (m: MenuItem) => {
    const { error } = await supabase.from("menu_items").update({ available: !m.available }).eq("id", m.id);
    if (error) toast.error(error.message);
    else toast.success(m.available ? `${m.name} → ${t("unavailable")}` : `${m.name} → ${t("available")}`);
  };

  if (loading)
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );

  return (
    <Tabs defaultValue="queue">
      <TabsList className="grid w-full max-w-sm grid-cols-2">
        <TabsTrigger value="queue" className="gap-1.5">
          {t("kitchen")}
          <span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs font-black text-primary">{orders.length}</span>
        </TabsTrigger>
        <TabsTrigger value="menu">{t("menuManagement")}</TabsTrigger>
      </TabsList>

      <TabsContent value="queue" className="mt-4">
        {orders.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-border p-12 text-center">
            <Inbox className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">{t("noOrders")}</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {orders.map((o, i) => (
              <article
                key={o.id}
                className="overflow-hidden rounded-2xl border border-border gradient-card shadow-card animate-slide-up"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <header className="flex items-center justify-between gap-2 border-b border-border p-4">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary/15 px-2 py-1 text-sm font-black text-primary">
                    <Hash className="h-3.5 w-3.5" /> {o.table_number}
                  </span>
                  <StatusBadge status={o.status}>{t(o.status as never)}</StatusBadge>
                </header>
                <p className="border-b border-border px-4 py-2 text-xs text-muted-foreground">
                  <MapPin className="mr-1 inline h-3 w-3" /> {o.location}
                </p>
                <ul className="divide-y divide-border">
                  {itemsFor(o.id).map((i) => (
                    <li key={i.id} className="px-4 py-2.5 text-sm">
                      <span className="text-lg font-black text-primary">{i.quantity}×</span>{" "}
                      <span className="font-bold">{i.item_name}</span>
                    </li>
                  ))}
                </ul>
                {o.notes && (
                  <p className="border-t border-border bg-warning/10 px-4 py-2 text-xs italic text-warning">
                    📝 {o.notes}
                  </p>
                )}
                <footer className="flex gap-2 border-t border-border p-3">
                  {o.status === "confirmed" && (
                    <Button
                      size="sm"
                      onClick={() => setStatus(o.id, "preparing")}
                      className="flex-1 gap-1 gradient-primary text-primary-foreground shadow-glow"
                    >
                      <Flame className="h-4 w-4" /> {t("markPreparing")}
                    </Button>
                  )}
                  {o.status === "preparing" && (
                    <Button
                      size="sm"
                      onClick={() => setStatus(o.id, "finished")}
                      className="flex-1 gap-1 bg-success text-success-foreground hover:bg-success/90"
                    >
                      <CheckCircle2 className="h-4 w-4" /> {t("markFinished")}
                    </Button>
                  )}
                </footer>
              </article>
            ))}
          </div>
        )}
      </TabsContent>

      <TabsContent value="menu" className="mt-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {menu.map((m) => (
            <div key={m.id} className="flex items-center gap-3 rounded-2xl border border-border gradient-card p-3 shadow-card">
              {resolveMenuImage(m.image_url) ? (
                <img
                  src={resolveMenuImage(m.image_url)}
                  alt=""
                  loading="lazy"
                  className={`h-14 w-14 flex-none rounded-xl object-cover ${!m.available ? "grayscale" : ""}`}
                />
              ) : (
                <div className="h-14 w-14 flex-none rounded-xl bg-muted" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{m.name}</p>
                <p className="text-xs text-muted-foreground capitalize">
                  {m.category} · {formatFRW(Number(m.price))}
                </p>
              </div>
              <Switch checked={m.available} onCheckedChange={() => toggleAvail(m)} />
            </div>
          ))}
        </div>
      </TabsContent>
    </Tabs>
  );
}
