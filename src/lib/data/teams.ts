import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db, fail, tags } from "./client";

export async function getCurrentSeason() {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.seasons);

  const { data, error } = await db()
    .from("seasons")
    .select("id, name, starts_on, ends_on, is_demo")
    .eq("is_current", true)
    .maybeSingle();
  if (error) fail("sezona", error);
  return data;
}

const TEAM_SELECT =
  "id, name, slug, description, cover_image_path, is_primary, is_demo, sort_order, category:categories(name, slug, is_youth, sort_order)";

/** Momčadi tekuće sezone: najprije seniori, zatim mlađe kategorije. */
export async function getTeams() {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.teams, tags.seasons);

  const season = await getCurrentSeason();
  if (!season) return [];

  const { data, error } = await db()
    .from("teams")
    .select(TEAM_SELECT)
    .eq("season_id", season.id)
    .order("sort_order")
    .order("name");
  if (error) fail("momčadi", error);

  return data.sort(
    (a, b) =>
      Number(b.is_primary) - Number(a.is_primary) ||
      (a.category?.sort_order ?? 0) - (b.category?.sort_order ?? 0) ||
      a.sort_order - b.sort_order,
  );
}

export type Team = Awaited<ReturnType<typeof getTeams>>[number];

export async function getTeamBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.teams, tags.seasons);

  const teams = await getTeams();
  return teams.find((t) => t.slug === slug) ?? null;
}

export async function getPrimaryTeam() {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.teams, tags.seasons);

  const teams = await getTeams();
  return teams.find((t) => t.is_primary) ?? null;
}

/**
 * Popis igrača momčadi. Čita isključivo maskirane view-ove (public_roster,
 * public_players): maloljetnicima baza već skraćuje prezime, skriva biografiju
 * i fotografiju bez privole roditelja.
 */
export async function getRoster(teamId: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.players, tags.teams);

  const client = db();
  const { data: roster, error } = await client
    .from("public_roster")
    .select("player_id, jersey_number, is_captain")
    .eq("team_id", teamId);
  if (error) fail("popis igrača", error);

  const ids = roster.map((r) => r.player_id).filter((id): id is string => !!id);
  if (ids.length === 0) return [];

  const { data: players, error: pErr } = await client
    .from("public_players")
    .select("id, slug, first_name, last_name, position, height_cm, photo_path, is_minor, is_demo")
    .in("id", ids);
  if (pErr) fail("igrači", pErr);

  return roster
    .map((r) => {
      const p = players.find((x) => x.id === r.player_id);
      return p ? { ...p, jersey_number: r.jersey_number, is_captain: !!r.is_captain } : null;
    })
    .filter((p) => p !== null)
    .sort((a, b) => (a.jersey_number ?? 999) - (b.jersey_number ?? 999));
}

export type RosterPlayer = Awaited<ReturnType<typeof getRoster>>[number];

export async function getTeamStaff(teamId: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.teams);

  const { data, error } = await db()
    .from("team_staff")
    .select("role_title, sort_order, staff:staff_members(id, full_name, photo_path, is_demo)")
    .eq("team_id", teamId)
    .order("sort_order");
  if (error) fail("stručni stožer", error);
  return data.filter((s) => s.staff !== null);
}

/** Pobjede i porazi se računaju u bazi (view team_records) iz odigranih utakmica. */
export async function getTeamRecord(teamId: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.matches);

  const { data, error } = await db()
    .from("team_records")
    .select("played, wins, losses, points_for, points_against, point_diff, home_wins, away_wins")
    .eq("team_id", teamId)
    .maybeSingle();
  if (error) fail("omjer pobjeda", error);
  return data;
}

export type TeamRecord = NonNullable<Awaited<ReturnType<typeof getTeamRecord>>>;

/**
 * Profil igrača – samo punoljetni igrači s javnim profilom. Maloljetnici nemaju
 * zasebnu stranicu (prikazuju se samo na popisu momčadi, s maskiranim podacima).
 */
export async function getPlayerProfile(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.players, tags.teams);

  const client = db();
  const { data: player, error } = await client
    .from("public_players")
    .select(
      "id, slug, first_name, last_name, position, height_cm, photo_path, bio, is_minor, is_demo",
    )
    .eq("slug", slug)
    .eq("is_minor", false)
    .maybeSingle();
  if (error) fail("igrač", error);
  if (!player?.id) return null;

  const { data: roster, error: rErr } = await client
    .from("public_roster")
    .select("team_id, jersey_number, is_captain")
    .eq("player_id", player.id);
  if (rErr) fail("igrač", rErr);

  const teams = await getTeams();
  const memberships = roster
    .map((r) => {
      const team = teams.find((t) => t.id === r.team_id);
      return team ? { team, jersey_number: r.jersey_number, is_captain: !!r.is_captain } : null;
    })
    .filter((m) => m !== null);

  return { ...player, memberships };
}

/** Slugovi punoljetnih igrača (za generateStaticParams). */
export async function getAdultPlayerSlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.players);

  const { data, error } = await db().from("public_players").select("slug").eq("is_minor", false);
  if (error) fail("igrači", error);
  return data.map((p) => p.slug).filter((s): s is string => !!s);
}
