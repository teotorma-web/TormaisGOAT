import type { Metadata } from "next";
import { PageHero } from "@/components/sections/page-hero";
import { DemoBadge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { getStandings, type Standing } from "@/lib/data/content";
import { formatDateShort } from "@/lib/data/format";
import { getCurrentSeason } from "@/lib/data/teams";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = {
  title: "Tablica",
  description: "Poredak KK Koprivnica u natjecanjima tekuće sezone.",
  alternates: { canonical: "/tablica" },
};

function StandingsTable({ competition }: { competition: Standing }) {
  const updated = competition.entries
    .map((e) => e.updated_at)
    .sort()
    .at(-1);
  const anyDemo = competition.is_demo || competition.entries.some((e) => e.is_demo);

  return (
    <section aria-labelledby={`tablica-${competition.id}`}>
      <div className="flex flex-wrap items-center gap-3">
        <h2
          id={`tablica-${competition.id}`}
          className="font-display text-4xl font-extrabold text-green-900 uppercase"
        >
          {competition.name}
        </h2>
        {anyDemo && <DemoBadge />}
      </div>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-neutral-100 bg-white shadow-sm">
        <table className="w-full text-left text-sm sm:text-base">
          <caption className="sr-only">
            Poredak: {competition.name}. Kratice: U utakmice, P pobjede, I izgubljene, KR koš
            razlika, B bodovi.
          </caption>
          <thead className="bg-green-950 font-display tracking-wider text-white uppercase">
            <tr>
              <th scope="col" className="py-3 pr-1.5 pl-3 text-center sm:pr-2 sm:pl-4">
                #
              </th>
              <th scope="col" className="px-2 py-3">
                Momčad
              </th>
              <th scope="col" className="px-1.5 py-3 text-center sm:px-2">
                <abbr title="Utakmice" className="no-underline">
                  U
                </abbr>
              </th>
              <th scope="col" className="px-1.5 py-3 text-center sm:px-2">
                <abbr title="Pobjede" className="no-underline">
                  P
                </abbr>
              </th>
              <th scope="col" className="px-1.5 py-3 text-center sm:px-2">
                <abbr title="Izgubljene" className="no-underline">
                  I
                </abbr>
              </th>
              <th scope="col" className="hidden px-2 py-3 text-center sm:table-cell">
                Koševi
              </th>
              <th scope="col" className="px-1.5 py-3 text-center sm:px-2">
                <abbr title="Koš razlika" className="no-underline">
                  KR
                </abbr>
              </th>
              <th scope="col" className="py-3 pr-3 pl-1.5 text-center sm:pr-4 sm:pl-2">
                <abbr title="Bodovi" className="no-underline">
                  B
                </abbr>
              </th>
            </tr>
          </thead>
          <tbody>
            {competition.entries.map((e) => {
              const diff = e.points_for - e.points_against;
              return (
                <tr
                  key={e.id}
                  aria-current={e.is_our_team ? "true" : undefined}
                  className={cn(
                    "border-t border-neutral-100 tabular-nums",
                    e.is_our_team && "bg-orange-100 font-bold text-green-950",
                  )}
                >
                  <td className="py-3 pr-1.5 pl-3 text-center font-display text-lg font-bold sm:pr-2 sm:pl-4">
                    {e.position}
                  </td>
                  <th scope="row" className="px-1.5 py-3 font-semibold sm:px-2">
                    {e.team_name}
                  </th>
                  <td className="px-1.5 py-3 text-center sm:px-2">{e.played}</td>
                  <td className="px-1.5 py-3 text-center sm:px-2">{e.wins}</td>
                  <td className="px-1.5 py-3 text-center sm:px-2">{e.losses}</td>
                  <td className="hidden px-2 py-3 text-center sm:table-cell">
                    {e.points_for}:{e.points_against}
                  </td>
                  <td className="px-1.5 py-3 text-center sm:px-2">
                    {diff > 0 ? `+${diff}` : diff}
                  </td>
                  <td className="py-3 pr-3 pl-1.5 text-center font-display text-lg font-extrabold sm:pr-4 sm:pl-2">
                    {e.league_points}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {updated && (
        <p className="mt-3 text-sm text-neutral-600">
          Ažurirano {formatDateShort(updated)} Službeni poredak objavljuje organizator natjecanja.
        </p>
      )}
    </section>
  );
}

export default async function Page() {
  const [season, standings] = await Promise.all([getCurrentSeason(), getStandings()]);

  return (
    <>
      <PageHero
        eyebrow={season ? `Sezona ${season.name}` : "Sezona"}
        title="Tablica"
        description="Poredak u natjecanjima u kojima nastupa naša seniorska momčad."
      />
      <section className="bg-neutral-50 py-16 sm:py-20">
        <Container className="flex flex-col gap-16">
          {standings.length ? (
            standings.map((c) => <StandingsTable key={c.id} competition={c} />)
          ) : (
            <EmptyState title="Tablica još nije objavljena">
              Poredak će biti objavljen nakon prvih odigranih kola.
            </EmptyState>
          )}
        </Container>
      </section>
    </>
  );
}
