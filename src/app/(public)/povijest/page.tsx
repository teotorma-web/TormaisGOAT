import type { Metadata } from "next";
import Image from "next/image";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/sections/page-hero";
import { DemoBadge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { getHistory } from "@/lib/data/content";
import { site } from "@/lib/site";
import { mediaUrl } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Povijest kluba",
  description: `Povijest KK Koprivnica, kluba osnovanog ${site.foundedYear}. godine.`,
  alternates: { canonical: "/povijest" },
};

/*
 * Povijest piše isključivo klub (kroz admin). Ovdje se ne smije pojaviti
 * nijedan izmišljeni podatak – jedino što prikazujemo bez unosa je godina
 * osnutka s grba kluba.
 */
export default async function Page() {
  const entries = await getHistory();

  return (
    <>
      <PageHero
        eyebrow={`Od ${site.foundedYear}.`}
        title="Povijest kluba"
        description="Ljudi, sezone i trenuci koji su obilježili košarku u Koprivnici."
      />
      <section className="bg-neutral-50 py-16 sm:py-20">
        <Container className="max-w-4xl">
          {entries.length ? (
            <ol className="relative border-l-2 border-green-900/15 pl-8 sm:pl-12">
              {entries.map((e) => {
                const img = mediaUrl(e.image_path);
                return (
                  <li key={e.id} className="relative pb-14 last:pb-0">
                    <span
                      aria-hidden="true"
                      className="absolute top-1 -left-[2.6rem] size-4 rounded-full border-4 border-neutral-50 bg-orange-500 ring-2 ring-orange-500 sm:-left-[3.6rem]"
                    />
                    <Reveal>
                      <div className="flex flex-wrap items-center gap-3">
                        {e.year && (
                          <p className="font-display text-5xl leading-none font-extrabold text-green-700">
                            {e.year}.
                          </p>
                        )}
                        {e.is_demo && <DemoBadge />}
                      </div>
                      <h2 className="mt-2 font-display text-3xl font-bold text-green-950 uppercase">
                        {e.title}
                      </h2>
                      {img && (
                        <Image
                          src={img}
                          alt=""
                          width={1200}
                          height={750}
                          sizes="(min-width: 896px) 50rem, 100vw"
                          className="mt-5 rounded-2xl"
                        />
                      )}
                      {e.body && (
                        <p className="mt-4 text-lg leading-relaxed whitespace-pre-line text-neutral-800">
                          {e.body}
                        </p>
                      )}
                    </Reveal>
                  </li>
                );
              })}
            </ol>
          ) : (
            <EmptyState title="Povijest kluba uskoro">
              Klub priprema pregled svoje povijesti od osnutka {site.foundedYear}. godine.
            </EmptyState>
          )}
        </Container>
      </section>
    </>
  );
}
