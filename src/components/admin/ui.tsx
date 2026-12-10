import { Plus } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export function PageHeader({
  title,
  description,
  actions,
  back,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-3xl">
        {back && (
          <Link
            href={back.href}
            className="mb-2 inline-block text-sm font-semibold text-green-700 underline-offset-4 hover:underline"
          >
            ← {back.label}
          </Link>
        )}
        <h1 className="font-display text-4xl leading-none font-extrabold text-green-950 uppercase sm:text-5xl">
          {title}
        </h1>
        {description && <p className="mt-3 text-neutral-600">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function NewButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex h-11 items-center gap-2 rounded-full bg-green-700 px-5 font-display text-sm font-bold tracking-wider text-white uppercase hover:bg-green-800"
    >
      <Plus aria-hidden="true" className="size-4" />
      {children}
    </Link>
  );
}

export function Panel({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn("rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6", className)}
      {...props}
    />
  );
}

/** Tablica s popisom zapisa; na uskim zaslonima se pomiče vodoravno. */
export function DataTable({ children, caption }: { children: ReactNode; caption: string }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        {children}
      </table>
    </div>
  );
}

export const th = "bg-neutral-100 px-4 py-3 font-semibold text-neutral-700";
export const td = "border-t border-neutral-100 px-4 py-3 align-middle";

export function Pill({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "green" | "orange" | "yellow";
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        tone === "neutral" && "bg-neutral-100 text-neutral-700",
        tone === "green" && "bg-green-100 text-green-800",
        tone === "orange" && "bg-orange-100 text-orange-700",
        tone === "yellow" && "border border-green-950 bg-yellow-400 text-green-950",
      )}
    >
      {children}
    </span>
  );
}

export function EditLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="font-semibold text-green-700 underline-offset-4 hover:underline">
      Uredi<span className="sr-only">: {label}</span>
    </Link>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center text-neutral-600">
      {children}
    </p>
  );
}
