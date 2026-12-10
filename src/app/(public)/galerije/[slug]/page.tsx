import { Suspense } from "react";
import { DetailSkeleton } from "@/components/sections/detail-skeleton";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/sections/page-hero";
import { PhotoPrivacyNote } from "@/components/sections/photo-privacy-note";
import { DemoBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { getGalleries, getGallery } from "@/lib/data/content";
import { formatPlainDate } from "@/lib/data/format";
import { slugParams } from "@/lib/data/static-params";
import { mediaUrl } from "@/lib/supabase/env";

export async function generateStaticParams() {
  return slugParams((await getGalleries()).map((g) => g.slug));
}

export async function generateMetadata({
  params,
}: PageProps<"/galerije/[slug]">): Promise<Metadata> {
  const gallery = await getGallery((await params).slug);
  if (!gallery) return {};
  return {
    title: gallery.title,
    description: gallery.description ?? `Fotografije: ${gallery.title}.`,
    alternates: { canonical: `/galerije/${gallery.slug}` },
  };
}

async function Content({ params }: Pick<PageProps<"/galerije/[slug]">, "params">) {
  const gallery = await getGallery((await params).slug);
  if (!gallery) notFound();

  return (
    <>
      <PageHero
        eyebrow={gallery.event_date ? formatPlainDate(gallery.event_date) : "Galerija"}
        title={gallery.title}
        description={gallery.description ?? undefined}
      >
        {gallery.is_demo && <DemoBadge className="mt-6" />}
      </PageHero>
      <section className="bg-neutral-50 py-16 sm:py-20">
        <Container className="flex flex-col gap-10">
          {gallery.photos.length ? (
            <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3">
              {gallery.photos.map((p) => {
                const src = mediaUrl(p.storage_path)!;
                return (
                  <li key={p.id} className="mb-4 break-inside-avoid">
                    <figure className="overflow-hidden rounded-2xl bg-white shadow-sm">
                      <a href={src} target="_blank" rel="noopener noreferrer">
                        <Image
                          src={src}
                          alt={p.alt ?? ""}
                          width={p.width ?? 1200}
                          height={p.height ?? 800}
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="h-auto w-full"
                        />
                        <span className="sr-only">Otvori fotografiju u punoj veličini</span>
                      </a>
                      {p.caption && (
                        <figcaption className="p-4 text-sm text-neutral-700">
                          {p.caption}
                        </figcaption>
                      )}
                    </figure>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState title="U ovoj galeriji još nema fotografija">
              {gallery.is_demo
                ? "Ovo je primjerna galerija – stvarne fotografije učitat će djelatnici kluba."
                : "Fotografije će biti dodane uskoro."}
            </EmptyState>
          )}
          <PhotoPrivacyNote />
          <ButtonLink href="/galerije" variant="outline" className="self-start">
            <ArrowLeft aria-hidden="true" className="size-4" />
            Sve galerije
          </ButtonLink>
        </Container>
      </section>
    </>
  );
}

/** Parametar adrese čita se unutar Suspensea, pa je prijelaz na stranicu trenutan. */
export default function Page({ params }: PageProps<"/galerije/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}
