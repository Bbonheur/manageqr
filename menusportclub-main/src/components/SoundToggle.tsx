import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX } from "lucide-react";
import { isSoundEnabled, setSoundEnabled } from "@/lib/notify";
import { useI18n } from "@/lib/i18n";

export function SoundToggle() {
  const { t } = useI18n();
  const [on, setOn] = useState(true);
  useEffect(() => setOn(isSoundEnabled()), []);
  const toggle = () => {
    const next = !on;
    setOn(next);
    setSoundEnabled(next);
  };
  return (
    <Button variant="ghost" size="sm" onClick={toggle} className="gap-1.5 text-xs">
      {on ? <Volume2 className="h-4 w-4 text-primary" /> : <VolumeX className="h-4 w-4 text-muted-foreground" />}
      <span className="hidden sm:inline">
        {t("sound")}: {on ? t("on") : t("off")}
      </span>
    </Button>
  );
}
