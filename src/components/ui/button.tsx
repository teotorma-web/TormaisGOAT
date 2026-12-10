import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "secondary" | "outline" | "outlineLight" | "ghost";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-display font-bold tracking-wider uppercase transition-[color,background-color,border-color,scale] duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50";

/**
 * primary      narančasti CTA, tekst green-950 (kontrast ~6:1)
 * secondary    zeleni gumb, green-700 jer bijeli tekst na green-500 nema dovoljan kontrast
 * outline      obrub za svijetle pozadine
 * outlineLight obrub za tamne pozadine
 */
const variants: Record<Variant, string> = {
  primary: "bg-orange-500 text-green-950 hover:bg-orange-300",
  secondary: "bg-green-700 text-white hover:bg-green-800",
  outline: "border-2 border-green-900/25 text-green-900 hover:border-green-900 hover:bg-green-50",
  outlineLight: "border-2 border-white/40 text-white hover:border-white hover:bg-white/10",
  ghost: "text-green-900 hover:bg-green-50",
};

const sizes: Record<Size, string> = {
  sm: "h-10 px-5 text-sm",
  md: "h-12 px-6 text-base",
  lg: "h-14 px-8 text-lg",
};

type StyleProps = { variant?: Variant; size?: Size };

export function buttonClasses({ variant = "primary", size = "md" }: StyleProps = {}) {
  return cn(base, variants[variant], sizes[size]);
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & StyleProps) {
  return (
    <button type={type} className={cn(buttonClasses({ variant, size }), className)} {...props} />
  );
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & StyleProps) {
  return <Link className={cn(buttonClasses({ variant, size }), className)} {...props} />;
}
