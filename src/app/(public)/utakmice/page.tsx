import type { Metadata } from "next";
import { MatchesBrowser } from "@/components/matches/matches-browser";
import { PageHero } from "@/components/sections/page-hero";
import { Container } from "@/components/ui/container";
import { getSeasonMatches } from "@/lib/data/matches";
import { getCurrentSeason, getTeams } from "@/lib/data/teams";

export const metadata: Metadata = {
  title: "Utakmice i rezultati",
  description: "Raspored utakmica i rezultati svih momčadi KK Koprivnica u tekućoj sezoni.",
  alternates: { canonical: "/utakmice" },
};

export default async function Page() {
  const [season, teams, matches] = await Promise.all([
    getCurrentSeason(),
    getTeams(),
    getSeasonMatches(),
  ]);

  return (
    <>
      <PageHero
        eyebrow={season ? `Sezona ${season.name}` : "Sezona"}
        title="Utakmice i rezultati"
        description="Raspored i rezultati svih momčadi. Vremena su po hrvatskom vremenu."
      />
      <section className="bg-neutral-50 py-16 sm:py-20">
        <Container>
          <MatchesBrowser
            matches={matches}
            teams={teams.map((t) => ({ id: t.id, name: t.name }))}
          />
        </Container>
      </section>
    </>
  );
}
