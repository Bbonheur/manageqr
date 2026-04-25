import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";
import { I18nProvider } from "@/lib/i18n";
import { CartProvider } from "@/lib/cart";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center animate-fade-in">
        <h1 className="text-8xl font-black text-gradient">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl gradient-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-glow transition-transform hover:scale-105"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#1a1410" },
      { title: "nsportclub — Real-time Restaurant Orders" },
      { name: "description", content: "Scan, order, enjoy. Live menu and real-time order tracking for nsportclub." },
      { property: "og:title", content: "nsportclub — Real-time Restaurant Orders" },
      { property: "og:description", content: "Scan, order, enjoy. Live menu and real-time order tracking for nsportclub." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "nsportclub — Real-time Restaurant Orders" },
      { name: "twitter:description", content: "Scan, order, enjoy. Live menu and real-time order tracking for nsportclub." },
      { property: "og:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/E2oeXGWdFvffYSMgcuCXSou9yQe2/social-images/social-1777115047860-2026tra52dd29071b79476ffb4766a04aa74dfb.webp" },
      { name: "twitter:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/E2oeXGWdFvffYSMgcuCXSou9yQe2/social-images/social-1777115047860-2026tra52dd29071b79476ffb4766a04aa74dfb.webp" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <I18nProvider>
      <CartProvider>
        <Outlet />
        <Toaster richColors position="top-center" />
      </CartProvider>
    </I18nProvider>
  );
}
