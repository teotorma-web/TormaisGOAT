import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageHeader, Panel } from "@/components/admin/ui";
import { currentSeason } from "@/lib/admin/options";
import { EDITORS, requirePageRole } from "@/lib/auth";
import { StandingsManager } from "./standings-manager";

export const metadata: Metadata = { title: "Tablica" };

export default async function Page() {
  const { supabase } = await requirePageRole(EDITORS);
  const season = await currentSeason(supabase);

  const { data: competitions } = season
    ? await supabase
        .from("competitions")
        .select(
          "id, name, kind, entries:standings_entries(id, position, team_name, played, wins, losses, points_for, points_against, league_points, is_our_team, is_demo)",
        )
        .eq("season_id", season.id)
        .in("kind", ["liga", "turnir"])
        .order("name")
    : { data: [] };

  return (
    <>
      <PageHeader
        title="Tablica"
        description="Poredak prepisujte iz službene tablice saveza nakon svakog kola. Na javnoj stranici prikazuje se uz datum zadnje izmjene."
      />
      {competitions?.length ? (
        <div className="flex flex-col gap-6">
          {competitions.map((c) => (
            <Panel key={c.id} aria-labelledby={`n-${c.id}`}>
              <h2
                id={`n-${c.id}`}
                className="mb-4 font-display text-2xl font-bold text-green-900 uppercase"
              >
                {c.name}
              </h2>
              <StandingsManager
                competitionId={c.id}
                rows={[...c.entries].sort((a, b) => a.position - b.position)}
              />
            </Panel>
          ))}
        </div>
      ) : (
        <Empty>
          Nema liga u tekućoj sezoni. Dodajte ih u{" "}
          <Link href="/admin/sifrarnici/natjecanja" className="text-green-700 underline">
            Šifrarnici → Natjecanja
          </Link>
          .
        </Empty>
      )}
    </>
  );
}
