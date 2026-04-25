import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Languages } from "lucide-react";

export function LangToggle() {
  const { lang, setLang } = useI18n();
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setLang(lang === "en" ? "fr" : "en")}
      className="gap-1.5 text-xs font-semibold uppercase tracking-wider"
    >
      <Languages className="h-3.5 w-3.5" />
      {lang === "en" ? "FR" : "EN"}
    </Button>
  );
}
