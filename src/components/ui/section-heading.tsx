import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type Props = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  tone?: "light" | "dark";
  align?: "left" | "center";
  as?: "h1" | "h2" | "h3";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  tone = "light",
  align = "left",
  as: Heading = "h2",
  className,
}: Props) {
  const dark = tone === "dark";
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && (
        <p
          className={cn(
            "mb-3 font-display text-sm font-bold tracking-[0.25em] uppercase",
            dark ? "text-yellow-400" : "text-orange-700",
          )}
        >
          {eyebrow}
        </p>
      )}
      <Heading
        className={cn(
          "font-display text-4xl leading-[0.95] font-extrabold text-balance uppercase sm:text-5xl lg:text-6xl",
          dark ? "text-white" : "text-green-900",
        )}
      >
        {title}
      </Heading>
      {description && (
        <p
          className={cn(
            "mt-5 text-lg leading-relaxed text-pretty",
            dark ? "text-green-100" : "text-neutral-700",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
