// Provjera prave Supabase baze iz perspektive anonimnog posjetitelja.
// Pokretanje: npm run db:check   (čita .env.local; ključeve nikad ne ispisuje)
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !anon) {
  console.error(
    "Nedostaje NEXT_PUBLIC_SUPABASE_URL ili NEXT_PUBLIC_SUPABASE_ANON_KEY u .env.local",
  );
  process.exit(1);
}

const db = createClient(url, anon, { auth: { persistSession: false } });
let failures = 0;
const ok = (name, cond, detail = "") => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -> " + detail : ""}`);
  if (!cond) failures++;
};

const news = await db.from("news_articles").select("slug, status");
ok(
  "vijesti: samo objavljene (3)",
  !news.error && news.data.length === 3,
  news.error?.message ?? `${news.data.length}`,
);

// "Zatvoreno" = nema prava na tablicu (greška) ili RLS ne vraća nijedan redak.
const closed = (res) => Boolean(res.error) || res.data.length === 0;

ok("tablica players zatvorena za javnost", closed(await db.from("players").select("id")));

const pub = await db.from("public_players").select("last_name, is_minor, bio");
const junior = pub.data?.find((p) => p.is_minor);
ok(
  "public_players: 15 igrača",
  pub.data?.length === 15,
  pub.error?.message ?? `${pub.data?.length}`,
);
ok("maloljetnik maskiran", junior?.last_name === "J." && junior?.bio === null);

const team = await db.from("teams").select("id").eq("slug", "seniori").single();
const rec = await db
  .from("team_records")
  .select("played, wins, losses, point_diff")
  .eq("team_id", team.data?.id ?? "");
const r = rec.data?.[0];
ok(
  "seniori 4-3-1, +7",
  r?.played === 4 && r?.wins === 3 && r?.losses === 1 && r?.point_diff === 7,
  rec.error?.message ?? JSON.stringify(r),
);

const next = await db.from("next_primary_match").select("round, starts_at");
ok(
  "sljedeća utakmica: 5. kolo",
  next.data?.[0]?.round === "5. kolo",
  next.error?.message ?? next.data?.[0]?.round,
);

ok(
  "pretplatnici zatvoreni za javnost",
  closed(await db.from("newsletter_subscribers").select("id")),
);
ok("profili zatvoreni za javnost", closed(await db.from("profiles").select("id")));

const write = await db.from("news_articles").insert({ title: "x", slug: "x-anon-test" });
ok("anon ne može pisati", Boolean(write.error));

console.log(failures ? `\n${failures} FAIL` : "\nSVE PROŠLO");
process.exit(failures ? 1 : 0);
