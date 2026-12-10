// Test sheme baze: migracije, RLS, maskiranje maloljetnika, DEMO cleanup.
// Pokreće se bez Dockera (PGlite); auth/storage sheme su minimalne zamjene za Supabase.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.argv[2] ?? process.cwd();
const db = new PGlite();
let failures = 0;
const ok = (name, cond, detail = "") => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -> " + detail : ""}`);
  if (!cond) failures++;
};

// --- Supabase stubs -------------------------------------------------------
await db.exec(`
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean,
    file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(),
    bucket_id text references storage.buckets(id), name text);
  alter table storage.objects enable row level security;
  grant usage on schema public, auth, storage to anon, authenticated, service_role;
  grant execute on function auth.uid() to anon, authenticated;
  -- Kao na pravom Supabaseu: tablice u public NISU automatski dostupne anon/authenticated
  -- (prava daje migracija s GRANT-ovima). Funkcije su po Postgres defaultu izvršive (PUBLIC).
  grant all on storage.objects to anon, authenticated;
`);

// --- Migrations + seed ----------------------------------------------------
const migDir = join(root, "supabase", "migrations");
for (const f of readdirSync(migDir)
  .filter((f) => f.endsWith(".sql"))
  .sort()) {
  try {
    await db.exec(readFileSync(join(migDir, f), "utf8"));
    ok(`migracija ${f}`, true);
  } catch (e) {
    ok(`migracija ${f}`, false, e.message);
    process.exit(1);
  }
}
try {
  await db.exec(readFileSync(join(root, "supabase", "seed.sql"), "utf8"));
  ok("seed.sql", true);
} catch (e) {
  ok("seed.sql", false, e.message);
  process.exit(1);
}

const q = async (sql) => (await db.query(sql)).rows;
const as = async (role, uid, fn) => {
  await db.exec(
    `set role ${role}; select set_config('request.jwt.claim.sub', '${uid ?? ""}', false);`,
  );
  try {
    return await fn();
  } finally {
    await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false);`);
  }
};
const fails = async (fn) => {
  try {
    await fn();
    return false;
  } catch {
    return true;
  }
};
// "Zatvoreno" = nema prava na tablicu (greška) ili RLS ne vraća nijedan redak.
const closed = async (sql) => {
  try {
    return (await q(sql)).length === 0;
  } catch {
    return true;
  }
};

// --- Anonimni posjetitelj -------------------------------------------------
await as("anon", null, async () => {
  const news = await q(`select slug from public.news_articles`);
  ok("anon vidi samo objavljene vijesti (3)", news.length === 3, `${news.length}`);
  ok("anon ne vidi nacrt", !news.some((n) => n.slug === "demo-nacrt-vijesti"));

  ok("anon nema pristup tablici players", await closed(`select * from public.players`));

  const pub = await q(
    `select first_name, last_name, is_minor, bio, photo_path from public.public_players order by slug`,
  );
  ok("public_players vraća 15 igrača", pub.length === 15, `${pub.length}`);
  const junior = pub.find((p) => p.is_minor);
  ok("maloljetnik: prezime samo inicijal", junior?.last_name === "J.", junior?.last_name);
  ok("maloljetnik: bez biografije", junior?.bio === null);
  const cols = Object.keys(pub[0] ?? {});
  ok("public_players ne sadrži datum rođenja", !cols.includes("birth_date"));

  const rec = await q(
    `select r.* from public.team_records r join public.teams t on t.id = r.team_id where t.slug = 'seniori'`,
  );
  ok(
    "seniori: 4 odigrane, 3 pobjede, 1 poraz",
    rec[0]?.played === 4 && rec[0]?.wins === 3 && rec[0]?.losses === 1,
    JSON.stringify(rec[0]),
  );
  ok("seniori: koš-razlika +7", rec[0]?.point_diff === 7, `${rec[0]?.point_diff}`);

  const next = await q(`select round from public.next_primary_match`);
  ok("sljedeća seniorska utakmica = 5. kolo", next[0]?.round === "5. kolo", next[0]?.round);

  ok(
    "anon ne može upisati vijest",
    await fails(() => q(`insert into public.news_articles (title, slug) values ('x','x')`)),
  );
  ok("anon ne čita pretplatnike", await closed(`select * from public.newsletter_subscribers`));
  ok("anon ne čita dnevnik", await closed(`select * from public.audit_log`));
  ok("anon ne čita profile", await closed(`select * from public.profiles`));
  ok("anon ne čita poruke", await closed(`select * from public.contact_messages`));
  ok(
    "anon ne upisuje pretplatnika (samo server, uz dvostruku potvrdu)",
    await fails(() =>
      q(`insert into public.newsletter_subscribers (email) values ('x@example.test')`),
    ),
  );
  ok(
    "anon ne upisuje poruku izravno (samo server, uz zaštitu od spama)",
    await fails(() =>
      q(
        `insert into public.contact_messages (name, email, message) values ('x','x@example.test','x')`,
      ),
    ),
  );
});

// --- Korisnici i uloge ----------------------------------------------------
const ADMIN = "11111111-1111-4111-8111-111111111111";
const FOTO = "22222222-2222-4222-8222-222222222222";
const NOBODY = "33333333-3333-4333-8333-333333333333";
await db.exec(`
  insert into auth.users (id, email, raw_user_meta_data) values
    ('${ADMIN}', 'admin@example.test', '{"full_name":"Test Admin"}'),
    ('${FOTO}', 'foto@example.test', '{}'),
    ('${NOBODY}', 'nobody@example.test', '{}');
`);
const profs = await q(`select id, full_name, role from public.profiles`);
ok(
  "trigger stvara profil za novog korisnika (bez uloge)",
  profs.length === 3 && profs.every((p) => p.role === null),
);
await db.exec(`update public.profiles set role = 'admin' where id = '${ADMIN}';
               update public.profiles set role = 'fotograf' where id = '${FOTO}';`);

await as("authenticated", NOBODY, async () => {
  ok(
    "prijavljen bez uloge ne može pisati",
    await fails(() => q(`insert into public.news_articles (title, slug) values ('x','x2')`)),
  );
  ok(
    "prijavljen bez uloge ne može si dodijeliti admina",
    (await q(`update public.profiles set role = 'admin' where id = '${NOBODY}' returning id`))
      .length === 0,
  );
  ok(
    "prijavljen bez uloge ne vidi tablicu players",
    (await q(`select * from public.players`)).length === 0,
  );
});

await as("authenticated", ADMIN, async () => {
  const ins = await q(
    `insert into public.news_articles (title, slug) values ('Test', 'test-admin') returning author_id`,
  );
  ok("admin piše vijest (author_id = admin)", ins[0]?.author_id === ADMIN);
  ok(
    "admin vidi nacrte",
    (await q(`select * from public.news_articles where status = 'draft'`)).length === 2,
  );
  ok("admin vidi tablicu players (15)", (await q(`select * from public.players`)).length === 15);
  ok(
    "završena utakmica bez rezultata je odbijena",
    await fails(() =>
      q(`
    insert into public.matches (team_id, opponent_id, starts_at, status)
    values ('00000000-0000-4000-8002-000000000001', '00000000-0000-4000-8007-000000000001', now(), 'finished')`),
    ),
  );
  ok(
    "neriješen rezultat je odbijen",
    await fails(() =>
      q(`
    insert into public.matches (team_id, opponent_id, starts_at, status, our_score, opponent_score)
    values ('00000000-0000-4000-8002-000000000001', '00000000-0000-4000-8007-000000000001', now(), 'finished', 70, 70)`),
    ),
  );
  ok(
    "admin učitava u media",
    (
      await q(
        `insert into storage.objects (bucket_id, name) values ('media', 'news/a.jpg') returning id`,
      )
    ).length === 1,
  );
  const audit = await q(
    `select * from public.audit_log where table_name = 'news_articles' and actor_id = '${ADMIN}'`,
  );
  ok("dnevnik bilježi admina", audit.length >= 1);
});

// Fotografije i privola
const GAL = (await q(`select id from public.galleries where slug = 'demo-galerija'`))[0].id;
await as("authenticated", FOTO, async () => {
  const ins = await q(
    `insert into public.photos (gallery_id, storage_path, contains_minors) values ('${GAL}', 'g/1.jpg', true) returning id`,
  );
  ok("fotograf dodaje fotografiju", ins.length === 1);
  ok(
    "fotograf NE može potvrditi privolu",
    await fails(() =>
      q(`update public.photos set consent_confirmed = true where id = '${ins[0].id}'`),
    ),
  );
  ok(
    "fotograf ne može pisati vijesti",
    await fails(() => q(`insert into public.news_articles (title, slug) values ('x','x3')`)),
  );
  ok(
    "fotograf učitava u private/pending/",
    (
      await q(
        `insert into storage.objects (bucket_id, name) values ('private', 'pending/1.jpg') returning id`,
      )
    ).length === 1,
  );
  ok(
    "fotograf ne učitava u private/privole/",
    await fails(() =>
      q(`insert into storage.objects (bucket_id, name) values ('private', 'privole/1.pdf')`),
    ),
  );
});
await as("anon", null, async () => {
  ok(
    "anon NE vidi fotografiju maloljetnika bez privole",
    (await q(`select * from public.photos`)).length === 0,
  );
});
await as("authenticated", ADMIN, async () => {
  const r = await q(
    `update public.photos set consent_confirmed = true returning consent_confirmed_by`,
  );
  ok("admin potvrđuje privolu (bilježi tko)", r[0]?.consent_confirmed_by === ADMIN);
});
await as("anon", null, async () => {
  ok(
    "anon vidi fotografiju nakon potvrde privole",
    (await q(`select * from public.photos`)).length === 1,
  );
});

// --- Brisanje DEMO podataka ----------------------------------------------
await db.exec(readFileSync(join(root, "supabase", "cleanup_demo.sql"), "utf8"));
const left = await q(`
  select (select count(*) from public.players where is_demo)::int as p,
         (select count(*) from public.matches where is_demo)::int as m,
         (select count(*) from public.news_articles where is_demo)::int as n,
         (select count(*) from public.news_articles)::int as all_news,
         (select count(*) from public.seasons)::int as s`);
ok(
  "cleanup briše sve DEMO zapise",
  left[0].p === 0 && left[0].m === 0 && left[0].n === 0 && left[0].s === 0,
  JSON.stringify(left[0]),
);
ok("cleanup čuva ne-DEMO sadržaj (admin vijest)", left[0].all_news === 1);

console.log(failures ? `\n${failures} FAIL` : "\nSVE PROŠLO");
process.exit(failures ? 1 : 0);
