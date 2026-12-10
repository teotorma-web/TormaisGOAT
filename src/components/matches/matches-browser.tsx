"use client";

import { useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { finished, upcoming } from "@/lib/data/match-utils";
import type { Match } from "@/lib/data/matches";
import { cn } from "@/lib/utils/cn";
import { MatchCard } from "./match-card";

type TeamOption = { id: string; name: string };

/** Raspored i rezultati s filtrom po momčadi (filtrira se u pregledniku, podaci su već učitani). */
export function MatchesBrowser({ matches, teams }: { matches: Match[]; teams: TeamOption[] }) {
  const [teamId, setTeamId] = useState<string | "all">(teams[0]?.id ?? "all");
  const list = teamId === "all" ? matches : matches.filter((m) => m.team_id === teamId);
  const next = upcoming(list);
  const done = finished(list);
  const options: TeamOption[] = [...teams, { id: "all", name: "Sve momčadi" }];

  return (
    <>
      {teams.length > 1 && (
        <div role="group" aria-label="Prikaži utakmice momčadi" className="flex flex-wrap gap-2">
          {options.map((t) => {
            const active = t.id === teamId;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTeamId(t.id)}
                className={cn(
                  "h-10 rounded-full px-5 font-display text-sm font-bold tracking-wider uppercase transition-colors",
                  active
                    ? "bg-green-900 text-white"
                    : "border-2 border-green-900/20 text-green-900 hover:border-green-900",
                )}
              >
                {t.name}
              </button>
            );
          })}
        </div>
      )}

      <section aria-labelledby="raspored" className="mt-12">
        <h2 id="raspored" className="font-display text-4xl font-extrabold text-green-900 uppercase">
          Raspored
        </h2>
        {next.length ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {next.map((m) => (
              <MatchCard key={m.id} match={m} showTeam={teamId === "all"} />
            ))}
          </div>
        ) : (
          <EmptyState className="mt-6" title="Nema najavljenih utakmica">
            Nove utakmice pojavit će se čim ih klub objavi.
          </EmptyState>
        )}
      </section>

      <section aria-labelledby="rezultati" className="mt-16 scroll-mt-28">
        <h2
          id="rezultati"
          className="font-display text-4xl font-extrabold text-green-900 uppercase"
        >
          Rezultati
        </h2>
        {done.length ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {done.map((m) => (
              <MatchCard key={m.id} match={m} showTeam={teamId === "all"} />
            ))}
          </div>
        ) : (
          <EmptyState className="mt-6" title="Još nema odigranih utakmica" />
        )}
      </section>
    </>
  );
}
