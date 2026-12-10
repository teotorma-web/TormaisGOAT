import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db, fail, tags } from "./client";
import { getCurrentSeason, getTeams } from "./teams";

// Jedan literal (ne spajanje stringova) kako bi supabase-js izveo točne tipove.
const MATCH_SELECT =
  "id, starts_at, status, is_home, our_score, opponent_score, round, ticket_url, notes, is_demo, team_id, team:teams(name, slug, is_primary), opponent:opponents(name, short_name, city, logo_path), venue:venues(name, city), competition:competitions(name, short_name, kind)";

/** Sve utakmice momčadi tekuće sezone, kronološki. */
export async function getSeasonMatches() {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.matches, tags.teams, tags.seasons);

  const season = await getCurrentSeason();
  if (!season) return [];
  const teamIds = (await getTeams()).map((t) => t.id);
  if (teamIds.length === 0) return [];

  const { data, error } = await db()
    .from("matches")
    .select(MATCH_SELECT)
    .in("team_id", teamIds)
    .order("starts_at");
  if (error) fail("utakmice", error);
  return data;
}

export type Match = Awaited<ReturnType<typeof getSeasonMatches>>[number];

/**
 * Sljedeća utakmica seniorske momčadi. Odluku "što je sljedeće" donosi baza
 * (view next_primary_match uspoređuje s now()), pa je kratki keš dovoljan.
 */
export async function getNextPrimaryMatch() {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.matches, tags.teams);

  const client = db();
  const { data: next, error } = await client.from("next_primary_match").select("id").maybeSingle();
  if (error) fail("sljedeća utakmica", error);
  if (!next?.id) return null;

  const { data, error: mErr } = await client
    .from("matches")
    .select(MATCH_SELECT)
    .eq("id", next.id)
    .maybeSingle();
  if (mErr) fail("sljedeća utakmica", mErr);
  return data;
}
