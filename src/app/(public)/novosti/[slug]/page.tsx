import { Suspense, ViewTransition } from "react";
import { DetailSkeleton } from "@/components/sections/detail-skeleton";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NewsCard } from "@/components/news/news-card";
import { RichText } from "@/components/news/rich-text";
import { PageHero } from "@/components/sections/page-hero";
import { DemoBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { getArticle, getNews } from "@/lib/data/content";
import { formatDateLong } from "@/lib/data/format";
import { slugParams } from "@/lib/data/static-params";
import { site } from "@/lib/site";
import { mediaUrl } from "@/lib/supabase/env";

export async function generateStaticParams() {
  return slugParams((await getNews(30)).map((n) => n.slug));
}

export async function generateMetadata({
  params,
}: PageProps<"/novosti/[slug]">): Promise<Metadata> {
  const article = await getArticle((await params).slug);
  if (!article) return {};
  const cover = mediaUrl(article.cover_image_path);
  return {
    title: article.title,
    description: article.excerpt ?? undefined,
    alternates: { canonical: `/novosti/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt ?? undefined,
      publishedTime: article.published_at ?? undefined,
      modifiedTime: article.updated_at,
      images: cover ? [{ url: cover, alt: article.cover_alt ?? "" }] : undefined,
    },
  };
}

async function Content({ params }: Pick<PageProps<"/novosti/[slug]">, "params">) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();

  const cover = mediaUrl(article.cover_image_path);
  const more = (await getNews(4)).filter((n) => n.id !== article.id).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    datePublished: article.published_at,
    dateModified: article.updated_at,
    image: cover ? [cover] : undefined,
    publisher: { "@type": "SportsOrganization", name: site.name },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // JSON.stringify ne može zatvoriti <script>, ali za svaki slučaj escapeamo "<".
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <PageHero
        eyebrow={article.team?.name ?? "Novosti"}
        title={article.title}
        description={article.excerpt ?? undefined}
      >
        <div className="mt-6 flex flex-wrap items-center gap-3 text-green-100">
          {article.published_at && (
            <time dateTime={article.published_at}>{formatDateLong(article.published_at)}</time>
          )}
          {article.is_demo && <DemoBadge />}
        </div>
      </PageHero>

      <article className="py-16 sm:py-20">
        <Container className="max-w-3xl">
          {cover && (
            <ViewTransition name={`vijest-${article.slug}`} share="morph" default="none">
              <figure className="-mt-28 mb-12 overflow-hidden rounded-2xl shadow-xl sm:-mt-36">
                <Image
                  src={cover}
                  alt={article.cover_alt ?? ""}
                  width={1200}
                  height={675}
                  sizes="(min-width: 768px) 48rem, 100vw"
                  className="aspect-video w-full object-cover"
                  priority
                />
              </figure>
            </ViewTransition>
          )}
          {article.content ? (
            <RichText content={article.content} />
          ) : (
            <p className="text-lg text-neutral-700">
              {article.excerpt ?? "Tekst članka bit će uskoro objavljen."}
            </p>
          )}
          <div className="mt-12 flex flex-wrap gap-3 border-t border-neutral-100 pt-8">
            <ButtonLink href="/novosti" variant="outline">
              <ArrowLeft aria-hidden="true" className="size-4" />
              Sve novosti
            </ButtonLink>
            {article.team && (
              <ButtonLink href={`/momcadi/${article.team.slug}`} variant="ghost">
                {article.team.name}
              </ButtonLink>
            )}
          </div>
        </Container>
      </article>

      {more.length > 0 && (
        <section aria-labelledby="jos-novosti" className="bg-neutral-50 py-16 sm:py-20">
          <Container>
            <h2
              id="jos-novosti"
              className="font-display text-4xl font-extrabold text-green-900 uppercase"
            >
              <Link href="/novosti" className="hover:underline">
                Još novosti
              </Link>
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {more.map((n) => (
                <NewsCard key={n.id} item={n} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}

/** Parametar adrese čita se unutar Suspensea, pa je prijelaz na stranicu trenutan. */
export default function Page({ params }: PageProps<"/novosti/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}
