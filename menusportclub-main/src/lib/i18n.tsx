import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Lang = "en" | "fr";

const dict = {
  en: {
    appName: "nsportclub",
    tagline: "Real-time restaurant orders",
    scanWelcome: "Welcome",
    scanIntro: "Scan, order, enjoy. Live menu updated in real time.",
    viewMenu: "View Menu",
    food: "Food",
    drinks: "Drinks",
    wines: "Wines",
    beers: "Beers",
    all: "All",
    table: "Table number",
    people: "Number of people",
    clientName: "Your name",
    clientNamePlaceholder: "e.g. Alice",
    location: "Location",
    locationUmbrella: "Umbrella Heineken",
    locationBingaroo: "Bingaroo",
    locationBigHouse: "Big House",
    selectLocation: "Select a location",
    cart: "Cart",
    yourCart: "Your Cart",
    empty: "Your cart is empty",
    add: "Add",
    remove: "Remove",
    total: "Total",
    placeOrder: "Place Order",
    orderPlaced: "Order placed!",
    orderPlacedDesc: "The waiter has been notified.",
    detailsRequired: "Please fill in your table details first.",
    backToMenu: "Back to Menu",
    home: "Home",
    admin: "Admin Hub",
    chooseSystem: "Choose Your System",
    clientSystem: "Client",
    clientDesc: "Scan QR to order",
    waiterSystem: "Waiter",
    waiterDesc: "Manage live orders",
    chefSystem: "Chef",
    chefDesc: "Kitchen station",
    login: "Login",
    logout: "Logout",
    email: "Email",
    password: "Password",
    fullName: "Full Name",
    signUp: "Sign Up",
    signIn: "Sign In",
    notes: "Special notes (optional)",
    pending: "Pending",
    confirmed: "Confirmed",
    preparing: "Preparing",
    finished: "Finished",
    served: "Served",
    cancelled: "Cancelled",
    confirmOrder: "Confirm & Send to Kitchen",
    markServed: "Mark as Served",
    markPreparing: "Start Preparing",
    markFinished: "Mark Finished",
    history: "History",
    liveOrders: "Live Orders",
    kitchen: "Kitchen",
    available: "Available",
    unavailable: "Unavailable",
    print: "Print Receipt",
    receipt: "Receipt",
    qty: "Qty",
    item: "Item",
    price: "Price",
    subtotal: "Subtotal",
    thanks: "Thank you for choosing nsportclub!",
    noOrders: "No orders yet. Live orders will appear here.",
    noHistory: "No completed orders in history yet.",
    role: "Role",
    waiter: "Waiter",
    chef: "Chef",
    welcomeBack: "Welcome back",
    accessDenied: "Access denied. Your account doesn't have the required role.",
    menuManagement: "Menu",
    sound: "Sound",
    on: "On",
    off: "Off",
    newOrder: "New order received",
    orderUpdate: "Order updated",
  },
  fr: {
    appName: "nsportclub",
    tagline: "Commandes restaurant en temps réel",
    scanWelcome: "Bienvenue",
    scanIntro: "Scannez, commandez, savourez. Menu en direct.",
    viewMenu: "Voir le Menu",
    food: "Plats",
    drinks: "Boissons",
    wines: "Vins",
    beers: "Bières",
    all: "Tout",
    table: "Numéro de table",
    people: "Nombre de personnes",
    clientName: "Votre nom",
    clientNamePlaceholder: "ex. Alice",
    location: "Emplacement",
    locationUmbrella: "Parasol Heineken",
    locationBingaroo: "Bingaroo",
    locationBigHouse: "Grande Maison",
    selectLocation: "Choisir un emplacement",
    cart: "Panier",
    yourCart: "Votre Panier",
    empty: "Votre panier est vide",
    add: "Ajouter",
    remove: "Retirer",
    total: "Total",
    placeOrder: "Passer la Commande",
    orderPlaced: "Commande passée !",
    orderPlacedDesc: "Le serveur a été averti.",
    detailsRequired: "Veuillez d'abord remplir les détails de votre table.",
    backToMenu: "Retour au Menu",
    home: "Accueil",
    admin: "Espace Admin",
    chooseSystem: "Choisissez votre Système",
    clientSystem: "Client",
    clientDesc: "Scannez le QR pour commander",
    waiterSystem: "Serveur",
    waiterDesc: "Gérer les commandes",
    chefSystem: "Chef",
    chefDesc: "Cuisine",
    login: "Connexion",
    logout: "Déconnexion",
    email: "Email",
    password: "Mot de passe",
    fullName: "Nom complet",
    signUp: "S'inscrire",
    signIn: "Se connecter",
    notes: "Notes spéciales (optionnel)",
    pending: "En attente",
    confirmed: "Confirmée",
    preparing: "En préparation",
    finished: "Terminée",
    served: "Servie",
    cancelled: "Annulée",
    confirmOrder: "Confirmer & Envoyer en Cuisine",
    markServed: "Marquer comme Servie",
    markPreparing: "Commencer la Préparation",
    markFinished: "Marquer Terminée",
    history: "Historique",
    liveOrders: "Commandes en direct",
    kitchen: "Cuisine",
    available: "Disponible",
    unavailable: "Indisponible",
    print: "Imprimer le Reçu",
    receipt: "Reçu",
    qty: "Qté",
    item: "Article",
    price: "Prix",
    subtotal: "Sous-total",
    thanks: "Merci d'avoir choisi nsportclub !",
    noOrders: "Aucune commande pour l'instant.",
    noHistory: "Aucune commande terminée dans l'historique.",
    role: "Rôle",
    waiter: "Serveur",
    chef: "Chef",
    welcomeBack: "Bon retour",
    accessDenied: "Accès refusé. Votre compte n'a pas le rôle requis.",
    menuManagement: "Menu",
    sound: "Son",
    on: "Activé",
    off: "Désactivé",
    newOrder: "Nouvelle commande reçue",
    orderUpdate: "Commande mise à jour",
  },
};

type Key = keyof typeof dict["en"];

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: Key) => string;
}

const I18nContext = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = typeof window !== "undefined" ? (localStorage.getItem("nsc-lang") as Lang | null) : null;
    if (saved === "en" || saved === "fr") setLangState(saved);
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    if (typeof window !== "undefined") localStorage.setItem("nsc-lang", l);
  };

  const t = (k: Key) => dict[lang][k] ?? k;

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}

export function formatFRW(amount: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(amount)) + " FRW";
}
