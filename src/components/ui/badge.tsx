import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

type Variant = "green" | "orange" | "dark" | "outline" | "outlineLight";

const variants: Record<Variant, string> = {
  green: "bg-green-100 text-green-800",
  orange: "bg-orange-100 text-orange-700",
  dark: "bg-green-900 text-yellow-400",
  outline: "border border-green-900/25 text-green-900",
  outlineLight: "border border-white/30 text-white",
};

export function Badge({
  variant = "green",
  className,
  ...props
}: ComponentProps<"span"> & { variant?: Variant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-display text-xs font-bold tracking-widest uppercase",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}

/** Obavezna oznaka za sav primjerni sadržaj (pravilo projekta: ništa izmišljeno bez oznake). */
export function DemoBadge({ className }: { className?: string }) {
  return (
    <span
      title="Primjerni sadržaj – nije stvarni podatak kluba"
      className={cn(
        "inline-flex items-center rounded-md border border-green-950 bg-yellow-400 px-2 py-0.5 font-display text-xs font-extrabold tracking-widest text-green-950 uppercase",
        className,
      )}
    >
      Demo<span className="sr-only"> – primjerni sadržaj</span>
    </span>
  );
}
