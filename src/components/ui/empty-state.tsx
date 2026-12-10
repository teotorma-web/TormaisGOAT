import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** Prikaz kad još nema objavljenog sadržaja – nikad se ne izmišlja zamjenski sadržaj. */
export function EmptyState({
  title,
  children,
  tone = "light",
  className,
}: {
  title: string;
  children?: ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-dashed p-8 text-center sm:p-12",
        tone === "light"
          ? "border-neutral-300 bg-white text-neutral-700"
          : "border-white/20 text-green-100",
        className,
      )}
    >
      <p
        className={cn(
          "font-display text-2xl font-bold uppercase",
          tone === "light" ? "text-green-900" : "text-white",
        )}
      >
        {title}
      </p>
      {children && <div className="mx-auto mt-2 max-w-md">{children}</div>}
    </div>
  );
}
