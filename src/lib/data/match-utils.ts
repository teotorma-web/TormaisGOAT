import type { Match } from "./matches";

/* Čiste pomoćne funkcije (bez pristupa bazi) – smiju se koristiti i u pregledniku. */

/** Odigrane utakmice, najnovije prve. */
export function finished(matches: Match[]) {
  return matches
    .filter((m) => m.status === "finished")
    .sort((a, b) => b.starts_at.localeCompare(a.starts_at));
}

/** Utakmice koje tek dolaze (uključujući odgođene), najbliže prve. */
export function upcoming(matches: Match[]) {
  return matches.filter(
    (m) => m.status === "scheduled" || m.status === "live" || m.status === "postponed",
  );
}

export function isWin(m: Pick<Match, "our_score" | "opponent_score">) {
  return m.our_score !== null && m.opponent_score !== null && m.our_score > m.opponent_score;
}
