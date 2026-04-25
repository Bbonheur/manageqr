import { Brand } from "@/components/Brand";
import { LangToggle } from "@/components/LangToggle";
import { SoundToggle } from "@/components/SoundToggle";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, LogOut, ShieldAlert, type LucideIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";

export function StaffShell({
  title,
  icon: Icon,
  children,
  email,
}: {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
  email?: string | null;
}) {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-background pb-12">
      <header className="sticky top-0 z-40 glass border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <Link to="/" className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary">
              <Icon className="h-4 w-4 text-primary-foreground" />
            </span>
            <span className="hidden truncate text-sm font-bold sm:inline">{title}</span>
            <Brand size="sm" />
          </div>
          <div className="flex items-center gap-1">
            <SoundToggle />
            <LangToggle />
            {email && (
              <Button variant="ghost" size="sm" onClick={() => supabase.auth.signOut()} className="gap-1.5">
                <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">{t("logout")}</span>
              </Button>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pt-6">{children}</main>
    </div>
  );
}

export function AccessDenied() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-destructive/30 bg-destructive/10 p-6 text-center">
      <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
      <p className="mt-3 font-bold">{t("accessDenied")}</p>
      <Button variant="outline" onClick={() => supabase.auth.signOut()} className="mt-4">
        {t("logout")}
      </Button>
    </div>
  );
}
