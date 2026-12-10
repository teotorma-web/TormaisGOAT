import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/sections/page-hero";
import { Badge, DemoBadge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { getCurrentSeason, getTeams } from "@/lib/data/teams";
import { mediaUrl } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Momčadi",
  description: "Seniorska momčad i mlađe kategorije KK Koprivnica.",
  alternates: { canonical: "/momcadi" },
};

export default async function Page() {
  const [season, teams] = await Promise.all([getCurrentSeason(), getTeams()]);

  return (
    <>
      <PageHero
        eyebrow={season ? `Sezona ${season.name}` : "Sezona"}
        title="Momčadi"
        description="Seniorska momčad i mlađe kategorije kluba."
      />
      <section className="bg-neutral-50 py-16 sm:py-20">
        <Container>
          {teams.length ? (
            <Reveal stagger={0.08} className="grid gap-6 md:grid-cols-2">
              {teams.map((t) => {
                const cover = mediaUrl(t.cover_image_path);
                return (
                  <article
                    key={t.id}
                    className="card-link group relative flex min-h-72 flex-col justify-end overflow-hidden rounded-2xl bg-green-950 p-6 text-white sm:p-8"
                  >
                    {cover ? (
                      <Image
                        src={cover}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 50vw, 100vw"
                        className="object-cover opacity-50 transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--color-green-700),transparent_65%)]"
                      />
                    )}
                    <div className="relative flex flex-col gap-3">
                      <div className="flex flex-wrap gap-2">
                        {t.category && <Badge variant="outlineLight">{t.category.name}</Badge>}
                        {t.is_primary && <Badge variant="dark">Prva momčad</Badge>}
                        {t.is_demo && <DemoBadge />}
                      </div>
                      <h2 className="font-display text-5xl leading-none font-extrabold uppercase">
                        <Link href={`/momcadi/${t.slug}`} className="stretched">
                          {t.name}
                        </Link>
                      </h2>
                      {t.description && (
                        <p className="line-clamp-2 max-w-md text-green-100">{t.description}</p>
                      )}
                      <span
                        aria-hidden="true"
                        className="inline-flex items-center gap-2 font-display font-bold tracking-wider text-yellow-400 uppercase"
                      >
                        Igrači i rezultati
                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </article>
                );
              })}
            </Reveal>
          ) : (
            <EmptyState title="Momčadi još nisu objavljene" />
          )}
        </Container>
      </section>
    </>
  );
}
