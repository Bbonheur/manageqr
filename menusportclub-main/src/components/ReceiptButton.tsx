import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Printer, Calendar, Clock, User, Hash, Users, MapPin, Heart } from "lucide-react";
import { formatFRW } from "@/lib/i18n";

interface Item {
  item_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}
interface OrderLike {
  id: string;
  table_number: number;
  people_count: number;
  location: string;
  client_name?: string | null;
  total_amount: number;
  notes: string | null;
  created_at: string;
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { weekday: "short", year: "numeric", month: "short", day: "numeric" });
}
function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

export function ReceiptButton({ order, items }: { order: OrderLike; items: Item[] }) {
  const [open, setOpen] = useState(false);
  const clientName = (order.client_name || "Valued Guest").trim();

  const handlePrint = () => {
    const w = window.open("", "_blank", "width=400,height=700");
    if (!w) return;
    w.document.write(`
<!doctype html><html><head><title>Receipt #${order.id.slice(0, 8)}</title>
<style>
body{font-family:'Courier New',monospace;color:#000;padding:16px;max-width:320px;margin:0 auto;font-size:12px}
h1{font-size:20px;text-align:center;margin:0 0 4px;letter-spacing:3px;font-weight:900}
.muted{color:#444;text-align:center;font-size:10px}
hr{border:none;border-top:1px dashed #000;margin:10px 0}
.dbl{border:none;border-top:2px solid #000;margin:10px 0}
.row{display:flex;justify-content:space-between;gap:8px;margin:2px 0}
.bold{font-weight:bold}
.total{font-size:15px;font-weight:900;border-top:2px solid #000;padding-top:6px;margin-top:6px}
.center{text-align:center}
.greet{text-align:center;margin:6px 0;font-size:13px;font-weight:bold;letter-spacing:1px}
.thanks{text-align:center;margin-top:6px;font-style:italic;font-size:11px;line-height:1.5}
.thanks-strong{font-weight:bold;font-size:12px;letter-spacing:1px;display:block;margin-top:4px;font-style:normal}
.heart{font-size:14px}
.box{border:1px dashed #000;padding:8px;margin:8px 0;text-align:center}
</style></head><body>
<h1>NSPORTCLUB</h1>
<div class="muted">Real-time Restaurant • Official Receipt</div>
<hr/>
<div class="row"><span>Receipt #:</span><span class="bold">${order.id.slice(0, 8).toUpperCase()}</span></div>
<div class="row"><span>Date:</span><span>${formatDate(order.created_at)}</span></div>
<div class="row"><span>Time:</span><span>${formatTime(order.created_at)}</span></div>
<hr/>
<div class="row"><span>Guest:</span><span class="bold">${clientName}</span></div>
<div class="row"><span>Table:</span><span class="bold">#${order.table_number}</span></div>
<div class="row"><span>Guests:</span><span>${order.people_count}</span></div>
<div class="row"><span>Area:</span><span>${order.location}</span></div>
<hr/>
${items
  .map(
    (i) => `
<div class="row"><span>${i.quantity} × ${i.item_name}</span><span>${formatFRW(Number(i.subtotal))}</span></div>
<div class="row muted" style="text-align:right;font-size:10px"><span></span><span>@ ${formatFRW(Number(i.unit_price))}</span></div>`,
  )
  .join("")}
<div class="row total"><span>TOTAL</span><span>${formatFRW(Number(order.total_amount))}</span></div>
${order.notes ? `<hr/><div><span class="bold">Notes:</span> ${order.notes}</div>` : ""}
<div class="dbl"></div>
<div class="greet">Dear ${clientName},</div>
<div class="thanks">
  It was our pleasure serving you.
  <span class="thanks-strong">THANK YOU FOR YOUR VALUED PATRONAGE</span>
  <span class="heart">♥</span>
</div>
<hr/>
<div class="center muted">Murakoze cyane • Merci beaucoup</div>
<div class="center muted">nsportclub — see you again soon!</div>
<script>window.onload=()=>{window.print();setTimeout(()=>window.close(),300)}</script>
</body></html>`);
    w.document.close();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <Printer className="h-4 w-4" /> Receipt
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[92vh] max-w-sm flex-col overflow-hidden p-0">
        <div className="flex-1 overflow-y-auto">
          {/* Decorative top edge */}
          <div className="h-2 bg-[repeating-linear-gradient(90deg,var(--primary)_0_8px,transparent_8px_16px)]" />

          <div className="bg-card p-6 font-mono text-sm">
            {/* Header */}
            <div className="text-center">
              <p className="text-xl font-black tracking-[0.3em] text-gradient">NSPORTCLUB</p>
              <p className="mt-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">
                Official Receipt
              </p>
            </div>

            <div className="my-3 border-t border-dashed border-border" />

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-1.5 rounded-lg bg-muted/50 px-2 py-1.5">
                <Calendar className="h-3 w-3 text-primary" />
                <span className="font-semibold">{formatDate(order.created_at)}</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg bg-muted/50 px-2 py-1.5">
                <Clock className="h-3 w-3 text-primary" />
                <span className="font-semibold">{formatTime(order.created_at)}</span>
              </div>
            </div>

            {/* Receipt # */}
            <div className="mt-2 flex justify-between text-xs">
              <span className="text-muted-foreground">Receipt #</span>
              <span className="font-bold">{order.id.slice(0, 8).toUpperCase()}</span>
            </div>

            <div className="my-3 border-t border-dashed border-border" />

            {/* Guest details */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <User className="h-3 w-3" /> Guest
                </span>
                <span className="font-bold text-primary">{clientName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Hash className="h-3 w-3" /> Table
                </span>
                <span className="font-bold">#{order.table_number}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Users className="h-3 w-3" /> People
                </span>
                <span className="font-bold">{order.people_count}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <MapPin className="h-3 w-3" /> Area
                </span>
                <span className="font-bold">{order.location}</span>
              </div>
            </div>

            <div className="my-3 border-t border-dashed border-border" />

            {/* Items */}
            <div className="space-y-1.5">
              {items.map((i, idx) => (
                <div key={idx} className="flex justify-between text-xs">
                  <span className="truncate pr-2">
                    <span className="font-bold text-primary">{i.quantity}×</span> {i.item_name}
                  </span>
                  <span className="font-semibold tabular-nums">{formatFRW(Number(i.subtotal))}</span>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-baseline justify-between border-t-2 border-foreground pt-3">
              <span className="text-sm font-black uppercase tracking-wider">Total</span>
              <span className="text-2xl font-black text-gradient tabular-nums">
                {formatFRW(Number(order.total_amount))}
              </span>
            </div>

            {order.notes && (
              <p className="mt-3 rounded-lg bg-muted/50 p-2 text-xs">
                <span className="font-bold">Notes:</span> {order.notes}
              </p>
            )}

            {/* Styled thank-you block */}
            <div className="my-4 border-t border-dashed border-border" />
            <div className="relative overflow-hidden rounded-xl border border-primary/30 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-4 text-center">
              <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-primary/10 blur-2xl" />
              <div className="absolute -bottom-4 -left-4 h-16 w-16 rounded-full bg-primary/10 blur-2xl" />
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Dear {clientName}
              </p>
              <p className="mt-2 text-sm italic leading-relaxed text-foreground/90">
                It was our pleasure serving you.
              </p>
              <div className="mt-3 flex items-center justify-center gap-1.5">
                <span className="h-px w-6 bg-primary/40" />
                <Heart className="h-3.5 w-3.5 fill-primary text-primary animate-pulse-glow" />
                <span className="h-px w-6 bg-primary/40" />
              </div>
              <p className="mt-2 text-sm font-black uppercase tracking-widest text-gradient">
                Thank you for your
              </p>
              <p className="text-sm font-black uppercase tracking-widest text-gradient">
                valued patronage
              </p>
            </div>

            <p className="mt-3 text-center text-[10px] uppercase tracking-widest text-muted-foreground">
              Murakoze cyane • Merci beaucoup
            </p>
          </div>

          {/* Decorative bottom edge */}
          <div className="h-2 bg-[repeating-linear-gradient(90deg,var(--primary)_0_8px,transparent_8px_16px)]" />
        </div>

        <div className="shrink-0 border-t border-border bg-card px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Button
            onClick={handlePrint}
            className="w-full gap-1.5 gradient-primary font-bold text-primary-foreground shadow-glow"
          >
            <Printer className="h-4 w-4" /> Print Receipt
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
