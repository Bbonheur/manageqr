import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Brand } from "@/components/Brand";
import { LangToggle } from "@/components/LangToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, ArrowLeft, type LucideIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";

interface Props {
  systemTitle: string;
  systemIcon: LucideIcon;
  description: string;
}

export function StaffAuthGate({ systemTitle, systemIcon: Icon, description }: Props) {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);

  const signIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(fd.get("email")),
      password: String(fd.get("password")),
    });
    setLoading(false);
    if (error) toast.error(error.message);
  };

  const signUp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: String(fd.get("email")),
      password: String(fd.get("password")),
      options: {
        emailRedirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
        data: { full_name: String(fd.get("full_name") || "") },
      },
    });
    setLoading(false);
    if (error) toast.error(error.message);
    else toast.success("Account created. You can sign in now.");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="glass border-b border-border">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <Link to="/" className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <Brand size="sm" />
          </div>
          <LangToggle />
        </div>
      </header>
      <main className="mx-auto max-w-md px-4 pt-12">
        <div className="rounded-3xl border border-border gradient-card p-6 shadow-elevated animate-fade-in">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl gradient-primary shadow-glow">
              <Icon className="h-6 w-6 text-primary-foreground" />
            </span>
            <div>
              <h1 className="text-xl font-black">{systemTitle}</h1>
              <p className="text-xs text-muted-foreground">{description}</p>
            </div>
          </div>

          <Tabs defaultValue="signin">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">{t("signIn")}</TabsTrigger>
              <TabsTrigger value="signup">{t("signUp")}</TabsTrigger>
            </TabsList>
            <TabsContent value="signin">
              <form onSubmit={signIn} className="space-y-3 pt-3">
                <div>
                  <Label htmlFor="si-email">{t("email")}</Label>
                  <Input id="si-email" name="email" type="email" required autoComplete="email" />
                </div>
                <div>
                  <Label htmlFor="si-pw">{t("password")}</Label>
                  <Input id="si-pw" name="password" type="password" required autoComplete="current-password" minLength={6} />
                </div>
                <Button type="submit" disabled={loading} className="w-full gradient-primary text-primary-foreground shadow-glow">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : t("signIn")}
                </Button>
              </form>
            </TabsContent>
            <TabsContent value="signup">
              <form onSubmit={signUp} className="space-y-3 pt-3">
                <div>
                  <Label htmlFor="su-name">{t("fullName")}</Label>
                  <Input id="su-name" name="full_name" required />
                </div>
                <div>
                  <Label htmlFor="su-email">{t("email")}</Label>
                  <Input id="su-email" name="email" type="email" required autoComplete="email" />
                </div>
                <div>
                  <Label htmlFor="su-pw">{t("password")}</Label>
                  <Input id="su-pw" name="password" type="password" required autoComplete="new-password" minLength={6} />
                </div>
                <Button type="submit" disabled={loading} className="w-full gradient-primary text-primary-foreground shadow-glow">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : t("signUp")}
                </Button>
                <p className="text-center text-[11px] text-muted-foreground">
                  The first account becomes admin. Admins assign waiter/chef roles.
                </p>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
