import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db, fail, tags } from "./client";
import { getCurrentSeason } from "./teams";

/* ------------------------------------------------------------------ tablica */

/** Ljestvice natjecanja tekuće sezone (unose ih djelatnici ručno u adminu). */
export async function getStandings() {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.standings, tags.seasons);

  const season = await getCurrentSeason();
  if (!season) return [];

  const { data, error } = await db()
    .from("competitions")
    .select(
      "id, name, short_name, kind, is_demo, entries:standings_entries(id, position, team_name, played, wins, losses, points_for, points_against, league_points, is_our_team, is_demo, updated_at)",
    )
    .eq("season_id", season.id)
    .order("name");
  if (error) fail("tablica", error);

  return data
    .filter((c) => c.entries.length > 0)
    .map((c) => ({ ...c, entries: [...c.entries].sort((a, b) => a.position - b.position) }));
}

export type Standing = Awaited<ReturnType<typeof getStandings>>[number];

/* ------------------------------------------------------------------ novosti */

const NEWS_LIST_SELECT =
  "id, title, slug, excerpt, cover_image_path, cover_alt, published_at, is_demo, team:teams(name, slug)";

export async function getNews(limit = 30) {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.news);

  // RLS ionako vraća samo objavljene; filtar je tu radi jasnoće i indeksa.
  const { data, error } = await db()
    .from("news_articles")
    .select(NEWS_LIST_SELECT)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) fail("novosti", error);
  return data;
}

export type NewsItem = Awaited<ReturnType<typeof getNews>>[number];

export async function getArticle(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(tags.news);

  const { data, error } = await db()
    .from("news_articles")
    .select(
      "id, title, slug, excerpt, content, cover_image_path, cover_alt, published_at, updated_at, is_demo, team:teams(name, slug)",
    )
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();
  if (error) fail("članak", error);
  return data;
}

/* ----------------------------------------------------------------- galerije */

export async function getGalleries() {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.galleries);

  const { data, error } = await db()
    .from("galleries")
    .select(
      "id, title, slug, description, event_date, is_demo, cover:photos!galleries_cover_photo_id_fkey(storage_path, alt), photos:photos!photos_gallery_id_fkey(count)",
    )
    .eq("status", "published")
    .order("event_date", { ascending: false, nullsFirst: false });
  if (error) fail("galerije", error);
  return data;
}

export type GalleryItem = Awaited<ReturnType<typeof getGalleries>>[number];

/**
 * Galerija s fotografijama. Fotografije s maloljetnicima bez potvrđene privole
 * baza uopće ne vraća javnosti (RLS), pa ih ovdje nije moguće slučajno prikazati.
 */
export async function getGallery(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(tags.galleries);

  const { data, error } = await db()
    .from("galleries")
    .select(
      "id, title, slug, description, event_date, is_demo, photos:photos!photos_gallery_id_fkey(id, storage_path, alt, caption, width, height, sort_order, is_demo)",
    )
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();
  if (error) fail("galerija", error);
  if (!data) return null;
  return { ...data, photos: [...data.photos].sort((a, b) => a.sort_order - b.sort_order) };
}

/* ---------------------------------------------------------------- sponzori */

export const tierLabels = {
  generalni: "Generalni sponzor",
  zlatni: "Zlatni sponzori",
  srebrni: "Srebrni sponzori",
  partner: "Partneri",
  medijski: "Medijski partneri",
} as const;

const tierOrder = Object.keys(tierLabels) as (keyof typeof tierLabels)[];

export async function getSponsors() {
  "use cache";
  cacheLife("days");
  cacheTag(tags.sponsors);

  const { data, error } = await db()
    .from("sponsors")
    .select("id, name, tier, logo_path, website_url, description, sort_order, is_demo")
    .eq("active", true)
    .order("sort_order")
    .order("name");
  if (error) fail("sponzori", error);
  return data.sort((a, b) => tierOrder.indexOf(a.tier) - tierOrder.indexOf(b.tier));
}

export type Sponsor = Awaited<ReturnType<typeof getSponsors>>[number];

/* ----------------------------------------------------------------- povijest */

export async function getHistory() {
  "use cache";
  cacheLife("days");
  cacheTag(tags.history);

  const { data, error } = await db()
    .from("history_entries")
    .select("id, year, title, body, image_path, is_demo")
    .eq("status", "published")
    .order("sort_order")
    .order("year", { nullsFirst: false });
  if (error) fail("povijest", error);
  return data;
}

/* ---------------------------------------------------------------- postavke */

export async function getSiteSettings() {
  "use cache";
  cacheLife("days");
  cacheTag(tags.settings);

  const { data, error } = await db()
    .from("site_settings")
    .select(
      "club_name, founded_year, address, email, phone, home_venue, social_links, enrollment_info",
    )
    .eq("id", 1)
    .maybeSingle();
  if (error) fail("postavke kluba", error);
  return data;
}
