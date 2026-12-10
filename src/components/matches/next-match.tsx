import { CalendarDays, MapPin, Ticket } from "lucide-react";
import { CourtLines } from "@/components/sections/court-lines";
import { DemoBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { formatDateLong, formatTime } from "@/lib/data/format";
import { getNextPrimaryMatch } from "@/lib/data/matches";
import { site } from "@/lib/site";
import { Countdown } from "./countdown";
import { initials } from "./match-card";

function Crest({ label, ours }: { label: string; ours?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <span
        aria-hidden="true"
        className={
          ours
            ? "grid size-20 place-items-center rounded-full bg-green-500 font-display text-2xl font-extrabold text-white ring-4 ring-white/10 sm:size-28 sm:text-4xl"
            : "grid size-20 place-items-center rounded-full bg-white font-display text-2xl font-extrabold text-green-950 ring-4 ring-white/10 sm:size-28 sm:text-4xl"
        }
      >
        {ours ? "KK" : initials(label)}
      </span>
      <span className="max-w-40 font-display text-lg leading-tight font-bold text-white uppercase sm:text-2xl">
        {label}
      </span>
    </div>
  );
}

/** Sekcija "Sljedeća utakmica" s odbrojavanjem (seniorska momčad). */
export async function NextMatch() {
  const match = await getNextPrimaryMatch();

  return (
    <section
      aria-labelledby="sljedeca-utakmica"
      className="relative overflow-hidden bg-green-950 py-20 text-white sm:py-28"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,var(--color-green-800),transparent_60%)]"
      />
      <CourtLines />
      <Container className="relative">
        <div className="flex flex-wrap items-center gap-3">
          <h2
            id="sljedeca-utakmica"
            className="font-display text-sm font-bold tracking-[0.3em] text-yellow-400 uppercase"
          >
            Sljedeća utakmica
          </h2>
          {match?.is_demo && <DemoBadge />}
        </div>

        {!match ? (
          <p className="mt-6 max-w-xl text-lg text-green-100">
            Raspored sljedećih utakmica bit će objavljen uskoro.
          </p>
        ) : (
          <div className="mt-8 grid items-center gap-12 lg:grid-cols-[1fr_auto]">
            <div>
              <div className="flex items-center justify-center gap-6 sm:justify-start sm:gap-10">
                <Crest
                  label={match.is_home ? site.name : (match.opponent?.name ?? "Protivnik")}
                  ours={match.is_home}
                />
                <span className="font-display text-3xl font-extrabold text-orange-500 sm:text-5xl">
                  VS
                </span>
                <Crest
                  label={match.is_home ? (match.opponent?.name ?? "Protivnik") : site.name}
                  ours={!match.is_home}
                />
              </div>
              <ul className="mt-8 flex flex-col gap-2 text-green-100 sm:flex-row sm:flex-wrap sm:gap-x-6">
                <li className="inline-flex items-center gap-2">
                  <CalendarDays aria-hidden="true" className="size-4 text-yellow-400" />
                  <time dateTime={match.starts_at}>
                    {formatDateLong(match.starts_at)}, {formatTime(match.starts_at)} h
                  </time>
                </li>
                {match.venue && (
                  <li className="inline-flex items-center gap-2">
                    <MapPin aria-hidden="true" className="size-4 text-yellow-400" />
                    {match.venue.name}
                    {match.venue.city && `, ${match.venue.city}`}
                  </li>
                )}
                {match.competition && (
                  <li>
                    {match.competition.name}
                    {match.round && ` · ${match.round}`}
                  </li>
                )}
              </ul>
            </div>
            <div className="flex flex-col items-start gap-6 lg:items-end">
              <Countdown startsAt={match.starts_at} />
              <div className="flex flex-wrap gap-3">
                {match.ticket_url && (
                  <ButtonLink href={match.ticket_url} target="_blank" rel="noopener noreferrer">
                    <Ticket aria-hidden="true" className="size-4" />
                    Ulaznice<span className="sr-only"> (otvara se u novom prozoru)</span>
                  </ButtonLink>
                )}
                <ButtonLink href="/utakmice" variant="outlineLight">
                  Cijeli raspored
                </ButtonLink>
              </div>
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
