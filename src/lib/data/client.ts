import "server-only";
import { createPublicClient } from "@/lib/supabase/public";

/**
 * Oznake keša. Admin (faza 4) nakon spremanja poziva updateTag(tags.x),
 * pa se javna stranica osvježi odmah, bez čekanja na istek keša.
 */
export const tags = {
  seasons: "seasons",
  teams: "teams",
  players: "players",
  matches: "matches",
  standings: "standings",
  news: "news",
  galleries: "galleries",
  sponsors: "sponsors",
  history: "history",
  settings: "settings",
} as const;

export const db = createPublicClient;

/** Greška baze na javnoj stranici: prikazuje se error.tsx, detalji samo u logu servera. */
export function fail(what: string, error: { message: string; code?: string }): never {
  console.error(`[baza] ${what}:`, error.code ?? "", error.message);
  throw new Error(`Podaci trenutno nisu dostupni (${what}).`);
}
