import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { DemoBadge } from "@/components/ui/badge";
import { formatDateShort } from "@/lib/data/format";
import type { NewsItem } from "@/lib/data/content";
import { mediaUrl } from "@/lib/supabase/env";
import { cn } from "@/lib/utils/cn";

/** Zamjena za naslovnu fotografiju: grb na zelenoj podlozi (ne izmišljamo fotografije). */
export function CoverFallback({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative grid size-full place-items-center overflow-hidden bg-green-900",
        className,
      )}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,var(--color-green-700),transparent_60%)]" />
      <Image
        src="/brand/kk-koprivnica-logo.png"
        alt=""
        width={96}
        height={110}
        className="relative w-1/4 max-w-24 opacity-30"
      />
    </div>
  );
}

export function NewsCard({ item, featured = false }: { item: NewsItem; featured?: boolean }) {
  const cover = mediaUrl(item.cover_image_path);
  return (
    <article className="card-link group relative flex flex-col overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-sm transition-shadow hover:shadow-lg">
      {/* Ista oznaka kao naslovna slika članka: slika "preleti" na stranicu vijesti. */}
      <ViewTransition name={`vijest-${item.slug}`} share="morph" default="none">
        <div
          className={cn("relative overflow-hidden", featured ? "aspect-[16/10]" : "aspect-[16/9]")}
        >
          {cover ? (
            <Image
              src={cover}
              alt={item.cover_alt ?? ""}
              fill
              sizes={
                featured
                  ? "(min-width: 1024px) 50vw, 100vw"
                  : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              }
              className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
            />
          ) : (
            <CoverFallback className="transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
          )}
          {item.is_demo && <DemoBadge className="absolute top-3 left-3" />}
        </div>
      </ViewTransition>
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <p className="flex flex-wrap items-center gap-x-3 text-sm text-neutral-600">
          {item.published_at && (
            <time dateTime={item.published_at}>{formatDateShort(item.published_at)}</time>
          )}
          {item.team && <span className="font-semibold text-green-700">{item.team.name}</span>}
        </p>
        <h3
          className={cn(
            "font-display leading-tight font-bold text-green-950 uppercase",
            featured ? "text-3xl sm:text-4xl" : "text-2xl",
          )}
        >
          <Link
            href={`/novosti/${item.slug}`}
            className="stretched decoration-orange-500 decoration-2 underline-offset-4 group-hover:underline"
          >
            {item.title}
          </Link>
        </h3>
        {item.excerpt && <p className="line-clamp-3 text-neutral-700">{item.excerpt}</p>}
      </div>
    </article>
  );
}
