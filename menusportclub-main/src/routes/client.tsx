import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/lib/cart";
import { useI18n, formatFRW } from "@/lib/i18n";
import { resolveMenuImage } from "@/lib/menuImages";
import { Brand } from "@/components/Brand";
import { LangToggle } from "@/components/LangToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Minus, ShoppingBag, ArrowLeft, Trash2, Loader2, CheckCircle2, MapPin, Users, Hash } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/client")({
  head: () => ({
    meta: [
      { title: "Order Now — nsportclub" },
      { name: "description", content: "Browse the live menu and place your order at nsportclub." },
    ],
  }),
  component: ClientPage,
});

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: "food" | "drinks" | "wines" | "beers";
  image_url: string | null;
  available: boolean;
}

function ClientPage() {
  const { t } = useI18n();
  const { items: cart, table, setTable, add, count, total } = useCart();
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | MenuItem["category"]>("all");
  const [showForm, setShowForm] = useState(!table);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      const { data } = await supabase.from("menu_items").select("*").order("category").order("name");
      if (mounted) {
        setMenu((data ?? []) as MenuItem[]);
        setLoading(false);
      }
    };
    load();
    const ch = supabase
      .channel("menu-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "menu_items" }, () => load())
      .subscribe();
    return () => {
      mounted = false;
      supabase.removeChannel(ch);
    };
  }, []);

  const cats: { key: typeof filter; label: string }[] = [
    { key: "all", label: t("all") },
    { key: "food", label: t("food") },
    { key: "drinks", label: t("drinks") },
    { key: "beers", label: t("beers") },
    { key: "wines", label: t("wines") },
  ];

  const filtered = filter === "all" ? menu : menu.filter((m) => m.category === filter);

  return (
    <div className="min-h-screen bg-background pb-32">
      <header className="sticky top-0 z-40 glass border-b border-border">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <Brand size="sm" />
          </div>
          <LangToggle />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-6">
        {table && !showForm && (
          <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-primary/30 bg-primary/10 p-3 text-sm animate-fade-in">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-background/50 px-2 py-1 font-semibold">
              <Hash className="h-3.5 w-3.5 text-primary" /> {table.table_number}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-background/50 px-2 py-1 font-semibold">
              <Users className="h-3.5 w-3.5 text-primary" /> {table.people_count}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-background/50 px-2 py-1 font-semibold">
              <MapPin className="h-3.5 w-3.5 text-primary" /> {table.location}
            </span>
            <Button variant="ghost" size="sm" className="ml-auto h-7 px-2 text-xs" onClick={() => setShowForm(true)}>
              Edit
            </Button>
          </div>
        )}

        {(showForm || !table) && <TableForm onSaved={() => setShowForm(false)} />}

        {/* Category pills */}
        <div className="sticky top-[60px] z-30 -mx-4 mb-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2 pt-2 backdrop-blur-md">
          {cats.map((c) => (
            <button
              key={c.key}
              onClick={() => setFilter(c.key)}
              className={`flex-none rounded-full border px-4 py-1.5 text-sm font-semibold transition-all ${
                filter === c.key
                  ? "border-primary bg-primary text-primary-foreground shadow-glow"
                  : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {filtered.map((m, i) => (
              <article
                key={m.id}
                className={`group relative overflow-hidden rounded-2xl border border-border gradient-card shadow-card transition-all animate-slide-up ${
                  !m.available ? "opacity-50" : "hover:-translate-y-0.5 hover:border-primary/40"
                }`}
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  {resolveMenuImage(m.image_url) ? (
                    <img
                      src={resolveMenuImage(m.image_url)}
                      alt={m.name}
                      loading="lazy"
                      width={768}
                      height={576}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">No image</div>
                  )}
                  {!m.available && (
                    <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm">
                      <span className="rounded-full bg-destructive px-3 py-1 text-xs font-bold uppercase text-destructive-foreground">
                        {t("unavailable")}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-bold leading-tight">{m.name}</h3>
                  {m.description && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{m.description}</p>}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-base font-black text-gradient">{formatFRW(Number(m.price))}</span>
                    <Button
                      size="sm"
                      disabled={!m.available}
                      onClick={() => {
                        if (!table) {
                          toast.error(t("detailsRequired"));
                          setShowForm(true);
                          return;
                        }
                        add({ id: m.id, name: m.name, price: Number(m.price), image_url: m.image_url });
                        toast.success(`${m.name} +1`);
                      }}
                      className="gap-1 rounded-full gradient-primary text-primary-foreground shadow-glow hover:opacity-95"
                    >
                      <Plus className="h-4 w-4" /> {t("add")}
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Floating cart bar */}
      <CartBar disabled={!table} />
    </div>
  );
}

function TableForm({ onSaved }: { onSaved: () => void }) {
  const { t } = useI18n();
  const { table, setTable } = useCart();
  const [tableNum, setTableNum] = useState(table?.table_number?.toString() ?? "");
  const [people, setPeople] = useState(table?.people_count?.toString() ?? "");
  const [loc, setLoc] = useState(table?.location ?? "");
  const [name, setName] = useState(table?.client_name ?? "");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const tn = parseInt(tableNum, 10);
    const pp = parseInt(people, 10);
    const cn = name.trim();
    if (!cn) return toast.error(t("clientName"));
    if (!tn || tn < 1 || tn > 100) return toast.error("Table 1-100");
    if (!pp || pp < 1 || pp > 50) return toast.error("People 1-50");
    if (!loc) return toast.error(t("selectLocation"));
    setTable({ table_number: tn, people_count: pp, location: loc, client_name: cn });
    toast.success("Saved");
    onSaved();
  };

  return (
    <form
      onSubmit={submit}
      className="mb-2 rounded-2xl border border-border gradient-card p-5 shadow-card animate-scale-in"
    >
      <h2 className="mb-1 text-lg font-bold">{t("scanWelcome")} 👋</h2>
      <p className="mb-4 text-sm text-muted-foreground">{t("scanIntro")}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="t-name" className="text-xs">{t("clientName")}</Label>
          <Input
            id="t-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("clientNamePlaceholder")}
            className="mt-1"
            maxLength={60}
            required
          />
        </div>
        <div>
          <Label htmlFor="t-num" className="text-xs">{t("table")}</Label>
          <Input
            id="t-num"
            type="number"
            inputMode="numeric"
            min={1}
            max={100}
            value={tableNum}
            onChange={(e) => setTableNum(e.target.value)}
            placeholder="1–100"
            className="mt-1"
            required
          />
        </div>
        <div>
          <Label htmlFor="t-ppl" className="text-xs">{t("people")}</Label>
          <Input
            id="t-ppl"
            type="number"
            inputMode="numeric"
            min={1}
            max={50}
            value={people}
            onChange={(e) => setPeople(e.target.value)}
            placeholder="1–50"
            className="mt-1"
            required
          />
        </div>
        <div className="sm:col-span-2">
          <Label className="text-xs">{t("location")}</Label>
          <Select value={loc} onValueChange={setLoc}>
            <SelectTrigger className="mt-1">
              <SelectValue placeholder={t("selectLocation")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Umbrella Heineken">{t("locationUmbrella")}</SelectItem>
              <SelectItem value="Bingaroo">{t("locationBingaroo")}</SelectItem>
              <SelectItem value="Big House">{t("locationBigHouse")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <Button type="submit" className="mt-4 w-full gradient-primary font-bold text-primary-foreground shadow-glow">
        {t("viewMenu")}
      </Button>
    </form>
  );
}

function CartBar({ disabled }: { disabled: boolean }) {
  const { t } = useI18n();
  const { items, count, total, setQty, remove, clear, table, notes, setNotes } = useCart();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const placeOrder = async () => {
    if (!table || items.length === 0) return;
    setSubmitting(true);
    try {
      const { data: order, error } = await supabase
        .from("orders")
        .insert({
          table_number: table.table_number,
          people_count: table.people_count,
          location: table.location,
          client_name: table.client_name,
          status: "pending",
          total_amount: total,
          notes: notes || null,
        })
        .select()
        .single();
      if (error || !order) throw error;

      const rows = items.map((i) => ({
        order_id: order.id,
        menu_item_id: i.id,
        item_name: i.name,
        unit_price: i.price,
        quantity: i.quantity,
        subtotal: i.price * i.quantity,
      }));
      const { error: e2 } = await supabase.from("order_items").insert(rows);
      if (e2) throw e2;

      setSuccess(true);
      toast.success(t("orderPlaced"), { description: t("orderPlacedDesc") });
      clear();
      setTimeout(() => {
        setOpen(false);
        setSuccess(false);
      }, 2200);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (count === 0) return null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          disabled={disabled}
          className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-md items-center justify-between rounded-2xl gradient-primary px-5 py-4 text-primary-foreground shadow-elevated transition-transform hover:scale-[1.02] disabled:opacity-50 safe-bottom animate-slide-up"
        >
          <div className="flex items-center gap-3">
            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-background/20">
              <ShoppingBag className="h-5 w-5" />
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-background text-xs font-black text-primary">
                {count}
              </span>
            </span>
            <span className="font-bold">{t("cart")}</span>
          </div>
          <span className="font-black">{formatFRW(total)}</span>
        </button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        className="flex h-[92vh] max-h-[92vh] flex-col rounded-t-3xl border-t border-border p-0"
      >
        <SheetHeader className="shrink-0 px-6 pt-6">
          <SheetTitle>{t("yourCart")}</SheetTitle>
        </SheetHeader>

        {success ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-12 animate-scale-in">
            <CheckCircle2 className="h-16 w-16 text-success" />
            <p className="text-xl font-bold">{t("orderPlaced")}</p>
            <p className="text-sm text-muted-foreground">{t("orderPlacedDesc")}</p>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-2 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">{t("empty")}</p>
              ) : (
                items.map((it) => (
                  <div key={it.id} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                    {resolveMenuImage(it.image_url) && (
                      <img src={resolveMenuImage(it.image_url)} alt="" className="h-12 w-12 rounded-lg object-cover" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{it.name}</p>
                      <p className="text-xs text-muted-foreground">{formatFRW(it.price)}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8 rounded-full"
                        onClick={() => setQty(it.id, it.quantity - 1)}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </Button>
                      <span className="w-6 text-center text-sm font-bold">{it.quantity}</span>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8 rounded-full"
                        onClick={() => setQty(it.id, it.quantity + 1)}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-destructive"
                        onClick={() => remove(it.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))
              )}

              <div className="pt-2">
                <Label htmlFor="notes" className="text-xs">{t("notes")}</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="mt-1 resize-none"
                />
              </div>
            </div>

            <div className="shrink-0 border-t border-border bg-card px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 shadow-elevated">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{t("total")}</span>
                <span className="text-2xl font-black text-gradient">{formatFRW(total)}</span>
              </div>
              <Button
                onClick={placeOrder}
                disabled={submitting || items.length === 0}
                className="mt-3 w-full gradient-primary text-primary-foreground shadow-glow"
                size="lg"
              >
                {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : t("placeOrder")}
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
