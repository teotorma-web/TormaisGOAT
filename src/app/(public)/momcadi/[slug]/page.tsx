import { Suspense } from "react";
import { DetailSkeleton } from "@/components/sections/detail-skeleton";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MatchCard } from "@/components/matches/match-card";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/sections/page-hero";
import { PlayerCard } from "@/components/teams/player-card";
import { RecordStats } from "@/components/teams/record-stats";
import { Badge, DemoBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { finished, upcoming } from "@/lib/data/match-utils";
import { getSeasonMatches } from "@/lib/data/matches";
import { slugParams } from "@/lib/data/static-params";
import { getRoster, getTeamBySlug, getTeamRecord, getTeams, getTeamStaff } from "@/lib/data/teams";

export async function generateStaticParams() {
  return slugParams((await getTeams()).map((t) => t.slug));
}

export async function generateMetadata({
  params,
}: PageProps<"/momcadi/[slug]">): Promise<Metadata> {
  const team = await getTeamBySlug((await params).slug);
  if (!team) return {};
  return {
    title: team.name,
    description: team.description ?? `Igrači, stručni stožer i rezultati: ${team.name}.`,
    alternates: { canonical: `/momcadi/${team.slug}` },
  };
}

async function Content({ params }: Pick<PageProps<"/momcadi/[slug]">, "params">) {
  const team = await getTeamBySlug((await params).slug);
  if (!team) notFound();

  const [roster, staff, record, matches] = await Promise.all([
    getRoster(team.id),
    getTeamStaff(team.id),
    getTeamRecord(team.id),
    getSeasonMatches(),
  ]);
  const own = matches.filter((m) => m.team_id === team.id);
  const next = upcoming(own).slice(0, 3);
  const results = finished(own).slice(0, 6);
  const isYouth = team.category?.is_youth;

  return (
    <>
      <PageHero
        eyebrow={team.category?.name ?? "Momčad"}
        title={team.name}
        description={team.description ?? undefined}
      >
        <div className="mt-6 flex flex-wrap gap-2">
          {team.is_primary && <Badge variant="dark">Prva momčad</Badge>}
          {team.is_demo && <DemoBadge />}
        </div>
      </PageHero>

      <section aria-labelledby="sezona" className="bg-green-950 pb-16 text-white sm:pb-20">
        <Container>
          <h2 id="sezona" className="sr-only">
            Učinak u sezoni
          </h2>
          <RecordStats record={record} tone="dark" />
        </Container>
      </section>

      <section aria-labelledby="igraci" className="bg-neutral-50 py-16 sm:py-20">
        <Container>
          <h2 id="igraci" className="font-display text-4xl font-extrabold text-green-900 uppercase">
            Igrači
          </h2>
          {isYouth && (
            <p className="mt-3 max-w-2xl text-neutral-700">
              Radi zaštite privatnosti maloljetnih igrača prikazujemo samo ime i inicijal prezimena.
              Fotografije objavljujemo isključivo uz pisanu privolu roditelja ili skrbnika.
            </p>
          )}
          {roster.length ? (
            <Reveal
              stagger={0.05}
              className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
            >
              {roster.map((p) => (
                <PlayerCard key={p.id} player={p} />
              ))}
            </Reveal>
          ) : (
            <EmptyState className="mt-8" title="Popis igrača još nije objavljen" />
          )}

          {staff.length > 0 && (
            <>
              <h2 className="mt-16 font-display text-4xl font-extrabold text-green-900 uppercase">
                Stručni stožer
              </h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {staff.map((s) => (
                  <li
                    key={s.staff!.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm"
                  >
                    <div>
                      <p className="text-sm font-semibold tracking-wider text-orange-700 uppercase">
                        {s.role_title}
                      </p>
                      <p className="font-display text-2xl font-bold text-green-950 uppercase">
                        {s.staff!.full_name}
                      </p>
                    </div>
                    {s.staff!.is_demo && <DemoBadge />}
                  </li>
                ))}
              </ul>
            </>
          )}
        </Container>
      </section>

      <section aria-labelledby="utakmice" className="py-16 sm:py-20">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2
              id="utakmice"
              className="font-display text-4xl font-extrabold text-green-900 uppercase"
            >
              Utakmice
            </h2>
            <ButtonLink href="/utakmice" variant="outline" size="sm">
              Sve utakmice
            </ButtonLink>
          </div>
          {next.length > 0 && (
            <>
              <h3 className="mt-8 font-display text-xl font-bold tracking-wider text-orange-700 uppercase">
                Sljedeće
              </h3>
              <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {next.map((m) => (
                  <MatchCard key={m.id} match={m} />
                ))}
              </div>
            </>
          )}
          <h3 className="mt-10 font-display text-xl font-bold tracking-wider text-orange-700 uppercase">
            Rezultati
          </h3>
          {results.length ? (
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {results.map((m) => (
                <MatchCard key={m.id} match={m} />
              ))}
            </div>
          ) : (
            <EmptyState className="mt-4" title="Još nema odigranih utakmica" />
          )}
        </Container>
      </section>
    </>
  );
}

/** Parametar adrese čita se unutar Suspensea, pa je prijelaz na stranicu trenutan. */
export default function Page({ params }: PageProps<"/momcadi/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}
