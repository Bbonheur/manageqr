import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
  quantity: number;
}

export interface TableInfo {
  table_number: number;
  people_count: number;
  location: string;
  client_name: string;
}

interface CartCtx {
  items: CartItem[];
  table: TableInfo | null;
  notes: string;
  setTable: (t: TableInfo | null) => void;
  setNotes: (n: string) => void;
  add: (item: Omit<CartItem, "quantity">) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  total: number;
  count: number;
}

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [table, setTableState] = useState<TableInfo | null>(null);
  const [notes, setNotesState] = useState("");

  // Persist
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem("nsc-cart");
      if (raw) {
        const data = JSON.parse(raw);
        if (Array.isArray(data.items)) setItems(data.items);
        if (data.table) setTableState(data.table);
        if (typeof data.notes === "string") setNotesState(data.notes);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem("nsc-cart", JSON.stringify({ items, table, notes }));
  }, [items, table, notes]);

  const setTable = (t: TableInfo | null) => setTableState(t);
  const setNotes = (n: string) => setNotesState(n);

  const add: CartCtx["add"] = (item) =>
    setItems((prev) => {
      const ex = prev.find((p) => p.id === item.id);
      if (ex) return prev.map((p) => (p.id === item.id ? { ...p, quantity: p.quantity + 1 } : p));
      return [...prev, { ...item, quantity: 1 }];
    });

  const remove = (id: string) => setItems((prev) => prev.filter((p) => p.id !== id));
  const setQty = (id: string, qty: number) =>
    setItems((prev) =>
      qty <= 0 ? prev.filter((p) => p.id !== id) : prev.map((p) => (p.id === id ? { ...p, quantity: qty } : p)),
    );
  const clear = () => {
    setItems([]);
    setNotesState("");
  };

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <Ctx.Provider value={{ items, table, notes, setTable, setNotes, add, remove, setQty, clear, total, count }}>
      {children}
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used within CartProvider");
  return c;
}
