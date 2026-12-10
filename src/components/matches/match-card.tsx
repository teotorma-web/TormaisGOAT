import { MapPin, Ticket } from "lucide-react";
import { Badge, DemoBadge } from "@/components/ui/badge";
import { formatDayMonth, formatTime, formatWeekday } from "@/lib/data/format";
import { isWin } from "@/lib/data/match-utils";
import type { Match } from "@/lib/data/matches";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils/cn";

const statusLabel: Partial<Record<Match["status"], string>> = {
  live: "Uživo",
  postponed: "Odgođeno",
  cancelled: "Otkazano",
};

/** Kratica za grb protivnika dok klub ne učita logotipe. */
export function initials(name: string) {
  return name
    .replace(/^(KK|HKK|BC)\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function Side({
  name,
  ours,
  score,
  won,
}: {
  name: string;
  ours: boolean;
  score: number | null;
  won?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden="true"
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-full font-display text-sm font-extrabold",
            ours ? "bg-green-700 text-white" : "bg-neutral-100 text-neutral-700",
          )}
        >
          {ours ? "KK" : initials(name)}
        </span>
        <span
          className={cn("truncate font-semibold", ours ? "text-green-900" : "text-neutral-800")}
        >
          {name}
        </span>
      </div>
      {score !== null && (
        <span
          className={cn(
            "font-display text-3xl font-extrabold tabular-nums",
            won ? "text-green-900" : "text-neutral-500",
          )}
        >
          {score}
        </span>
      )}
    </div>
  );
}

export function MatchCard({ match, showTeam = false }: { match: Match; showTeam?: boolean }) {
  const done = match.status === "finished";
  const win = done && isWin(match);
  const opponent = match.opponent?.name ?? "Protivnik";
  const us = { name: site.name, ours: true, score: done ? match.our_score : null, won: win };
  const them = {
    name: opponent,
    ours: false,
    score: done ? match.opponent_score : null,
    won: done && !win,
  };
  const [first, second] = match.is_home ? [us, them] : [them, us];
  const status = statusLabel[match.status];

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm sm:p-6">
      <header className="flex flex-wrap items-center gap-2 text-sm">
        <time
          dateTime={match.starts_at}
          className="font-display font-bold tracking-wider text-green-900 uppercase"
        >
          {formatWeekday(match.starts_at)} {formatDayMonth(match.starts_at)} ·{" "}
          {formatTime(match.starts_at)}
        </time>
        <span className="text-neutral-500">{match.is_home ? "Doma" : "Gost"}</span>
        <span className="ml-auto flex flex-wrap items-center gap-2">
          {status && <Badge variant="orange">{status}</Badge>}
          {done && <Badge variant={win ? "green" : "outline"}>{win ? "Pobjeda" : "Poraz"}</Badge>}
          {match.is_demo && <DemoBadge />}
        </span>
      </header>

      <h3 className="sr-only">
        {first.name} – {second.name}
        {done && `, rezultat ${first.score}:${second.score}`}
      </h3>
      <div className="flex flex-col gap-2" aria-hidden="true">
        <Side {...first} />
        <Side {...second} />
      </div>

      <footer className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-neutral-100 pt-3 text-sm text-neutral-600">
        {showTeam && match.team && (
          <span className="font-semibold text-green-800">{match.team.name}</span>
        )}
        {match.competition && (
          <span>
            {match.competition.short_name ?? match.competition.name}
            {match.round && `, ${match.round}`}
          </span>
        )}
        {match.venue && (
          <span className="inline-flex items-center gap-1">
            <MapPin aria-hidden="true" className="size-3.5" />
            {match.venue.name}
            {match.venue.city && `, ${match.venue.city}`}
          </span>
        )}
        {match.ticket_url && !done && (
          <a
            href={match.ticket_url}
            className="ml-auto inline-flex items-center gap-1 font-semibold text-orange-700 underline-offset-4 hover:underline"
            rel="noopener noreferrer"
            target="_blank"
          >
            <Ticket aria-hidden="true" className="size-4" />
            Ulaznice<span className="sr-only"> (otvara se u novom prozoru)</span>
          </a>
        )}
      </footer>
    </article>
  );
}
