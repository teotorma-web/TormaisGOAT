import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { NewsCard } from "@/components/news/news-card";
import { PageHero } from "@/components/sections/page-hero";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { getNews } from "@/lib/data/content";

export const metadata: Metadata = {
  title: "Novosti",
  description: "Vijesti, najave i izvještaji s utakmica KK Koprivnica.",
  alternates: { canonical: "/novosti" },
};

export default async function Page() {
  const [first, ...rest] = await getNews(30);

  return (
    <>
      <PageHero
        eyebrow="Iz kluba"
        title="Novosti"
        description="Najave, izvještaji s utakmica i vijesti iz svih kategorija kluba."
      />
      <section className="bg-neutral-50 py-16 sm:py-20">
        <Container>
          {first ? (
            <>
              <h2 className="sr-only">Sve objavljene vijesti</h2>
              <NewsCard item={first} featured />
              {rest.length > 0 && (
                <Reveal stagger={0.06} className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {rest.map((n) => (
                    <NewsCard key={n.id} item={n} />
                  ))}
                </Reveal>
              )}
            </>
          ) : (
            <EmptyState title="Još nema objavljenih vijesti" />
          )}
        </Container>
      </section>
    </>
  );
}
