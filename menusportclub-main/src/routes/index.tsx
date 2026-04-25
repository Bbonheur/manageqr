import { createFileRoute, Link } from "@tanstack/react-router";
import { QrCode, ChefHat, ConciergeBell, ArrowRight, Flame, Wifi, Bell } from "lucide-react";
import { Brand } from "@/components/Brand";
import { LangToggle } from "@/components/LangToggle";
import { useI18n } from "@/lib/i18n";
import heroImg from "@/assets/hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "nsportclub — Admin Hub" },
      { name: "description", content: "Access the Client, Waiter, and Chef systems for nsportclub." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { t } = useI18n();

  const systems = [
    {
      to: "/client" as const,
      icon: QrCode,
      title: t("clientSystem"),
      desc: t("clientDesc"),
      tone: "from-primary to-primary-glow",
    },
    {
      to: "/waiter" as const,
      icon: ConciergeBell,
      title: t("waiterSystem"),
      desc: t("waiterDesc"),
      tone: "from-primary-glow to-primary",
    },
    {
      to: "/chef" as const,
      icon: ChefHat,
      title: t("chefSystem"),
      desc: t("chefDesc"),
      tone: "from-primary to-primary-glow",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 glass border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Brand />
          <LangToggle />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:pt-12">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-border shadow-elevated animate-fade-in">
          <img
            src={heroImg}
            alt="nsportclub interior"
            width={1600}
            height={900}
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/30" />
          <div className="relative px-6 py-12 sm:px-12 sm:py-20">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-primary">
              <Flame className="h-3.5 w-3.5" /> {t("admin")}
            </div>
            <h1 className="mt-4 text-4xl font-black leading-tight tracking-tight sm:text-6xl">
              {t("chooseSystem")}
              <span className="block text-gradient">nsportclub</span>
            </h1>
            <p className="mt-3 max-w-md text-base text-muted-foreground sm:text-lg">{t("tagline")}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Wifi className="h-3.5 w-3.5 text-success" /> Live sync
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Bell className="h-3.5 w-3.5 text-primary" /> Real-time alerts
              </span>
            </div>
          </div>
        </section>

        {/* System cards */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {systems.map((s, i) => (
            <Link
              key={s.to}
              to={s.to}
              className="group relative overflow-hidden rounded-2xl border border-border gradient-card p-6 shadow-card transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-glow animate-slide-up"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className={`mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${s.tone} shadow-glow`}>
                <s.icon className="h-7 w-7 text-primary-foreground" strokeWidth={2.25} />
              </div>
              <h3 className="text-2xl font-bold tracking-tight">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
              <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                Open <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
              <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-primary/10 blur-3xl transition-opacity group-hover:bg-primary/20" />
            </Link>
          ))}
        </section>

        <p className="mt-10 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} nsportclub · Real-time Bar & Resto management Created by <a href="https://v0-portfolio-websiteange.vercel.app/" className="underline hover:no-underline" target="_blank" rel="noreferrer">Ange Bonheur</a>
        </p>
      </main>
    </div>
  );
}
