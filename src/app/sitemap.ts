import type { MetadataRoute } from "next";
import { getGalleries, getNews } from "@/lib/data/content";
import { getAdultPlayerSlugs, getTeams } from "@/lib/data/teams";
import { site } from "@/lib/site";

/*
 * Popis javnih stranica za tražilice. Maloljetni igrači nemaju vlastite
 * stranice, pa ih ovdje nema; admin i newsletter poveznice nisu za indeksiranje.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [news, teams, galleries, players] = await Promise.all([
    getNews(500),
    getTeams(),
    getGalleries(),
    getAdultPlayerSlugs(),
  ]);
  const url = (path: string) => `${site.url}${path}`;

  const fixed: MetadataRoute.Sitemap = [
    { url: url("/"), changeFrequency: "daily", priority: 1 },
    { url: url("/utakmice"), changeFrequency: "daily", priority: 0.9 },
    { url: url("/tablica"), changeFrequency: "weekly", priority: 0.8 },
    { url: url("/novosti"), changeFrequency: "daily", priority: 0.8 },
    { url: url("/momcadi"), changeFrequency: "monthly", priority: 0.7 },
    { url: url("/galerije"), changeFrequency: "weekly", priority: 0.6 },
    { url: url("/sponzori"), changeFrequency: "monthly", priority: 0.5 },
    { url: url("/povijest"), changeFrequency: "yearly", priority: 0.5 },
    { url: url("/upisi"), changeFrequency: "monthly", priority: 0.8 },
    { url: url("/kontakt"), changeFrequency: "yearly", priority: 0.5 },
    { url: url("/privatnost"), changeFrequency: "yearly", priority: 0.2 },
  ];

  return [
    ...fixed,
    ...news.map((n) => ({
      url: url(`/novosti/${n.slug}`),
      lastModified: n.published_at ?? undefined,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...teams.map((t) => ({ url: url(`/momcadi/${t.slug}`), priority: 0.6 })),
    ...galleries.map((g) => ({ url: url(`/galerije/${g.slug}`), priority: 0.4 })),
    ...players.map((slug) => ({ url: url(`/igraci/${slug}`), priority: 0.4 })),
  ];
}
