import { Images } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CoverFallback } from "@/components/news/news-card";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/sections/page-hero";
import { PhotoPrivacyNote } from "@/components/sections/photo-privacy-note";
import { DemoBadge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { getGalleries } from "@/lib/data/content";
import { formatPlainDate, plural } from "@/lib/data/format";
import { mediaUrl } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Galerije",
  description: "Fotografije s utakmica i događanja KK Koprivnica.",
  alternates: { canonical: "/galerije" },
};

export default async function Page() {
  const galleries = await getGalleries();

  return (
    <>
      <PageHero
        eyebrow="Fotografije"
        title="Galerije"
        description="Fotografije s utakmica, treninga i klupskih događanja."
      />
      <section className="bg-neutral-50 py-16 sm:py-20">
        <Container className="flex flex-col gap-10">
          {galleries.length ? (
            <Reveal stagger={0.06} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {galleries.map((g) => {
                const cover = mediaUrl(g.cover?.storage_path);
                const count = g.photos[0]?.count ?? 0;
                return (
                  <article
                    key={g.id}
                    className="card-link group relative overflow-hidden rounded-2xl bg-white shadow-sm"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      {cover ? (
                        <Image
                          src={cover}
                          alt={g.cover?.alt ?? ""}
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                        />
                      ) : (
                        <CoverFallback />
                      )}
                      {g.is_demo && <DemoBadge className="absolute top-3 left-3" />}
                    </div>
                    <div className="p-5">
                      <h2 className="font-display text-2xl leading-tight font-bold text-green-950 uppercase">
                        <Link href={`/galerije/${g.slug}`} className="stretched">
                          {g.title}
                        </Link>
                      </h2>
                      <p className="mt-2 flex flex-wrap items-center gap-x-4 text-sm text-neutral-600">
                        {g.event_date && <span>{formatPlainDate(g.event_date)}</span>}
                        <span className="inline-flex items-center gap-1">
                          <Images aria-hidden="true" className="size-4" />
                          {count} {plural(count, "fotografija", "fotografije", "fotografija")}
                        </span>
                      </p>
                    </div>
                  </article>
                );
              })}
            </Reveal>
          ) : (
            <EmptyState title="Još nema objavljenih galerija" />
          )}
          <PhotoPrivacyNote />
        </Container>
      </section>
    </>
  );
}
