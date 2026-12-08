import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils/cn";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label={`${site.name} – početna stranica`}
      className={cn("group flex items-center gap-3 text-white", className)}
    >
      <Image
        src="/brand/kk-koprivnica-logo.png"
        alt=""
        width={44}
        height={50}
        className={cn("h-auto transition-[width] duration-300", compact ? "w-9" : "w-11")}
        priority
      />
      <span className="font-display text-xl leading-none font-extrabold tracking-wide uppercase">
        KK <span className="text-green-400">Koprivnica</span>
      </span>
    </Link>
  );
}
