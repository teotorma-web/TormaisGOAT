import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export function Card({
  tone = "light",
  className,
  ...props
}: ComponentProps<"div"> & { tone?: "light" | "dark" }) {
  return (
    <div
      className={cn(
        "rounded-2xl p-6 sm:p-8",
        tone === "light"
          ? "border border-neutral-100 bg-white text-neutral-900 shadow-sm"
          : "border border-white/10 bg-green-900 text-white",
        className,
      )}
      {...props}
    />
  );
}
