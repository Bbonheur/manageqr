import { Link } from "@tanstack/react-router";
import { Flame } from "lucide-react";

export function Brand({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sz = size === "sm" ? "text-base" : size === "lg" ? "text-3xl" : "text-xl";
  const ic = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-7 w-7" : "h-5 w-5";
  return (
    <Link to="/" className="flex items-center gap-2 group">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl gradient-primary shadow-glow">
        <Flame className={`${ic} text-primary-foreground`} strokeWidth={2.5} />
      </span>
      <span className={`font-black tracking-tight ${sz}`}>
        <span className="text-foreground">n</span>
        <span className="text-gradient">sport</span>
        <span className="text-foreground">club</span>
      </span>
    </Link>
  );
}
