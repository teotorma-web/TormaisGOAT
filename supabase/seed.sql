-- =============================================================================
-- DEMO PODACI – isključivo za razvoj i prikaz izgleda.
-- Sve je izmišljeno i označeno (is_demo = true, "DEMO" u nazivu).
-- Ništa od ovoga ne predstavlja stvarne igrače, rezultate, sponzore ni povijest
-- KK Koprivnica. Brisanje: supabase/cleanup_demo.sql
-- Datumi utakmica računaju se relativno od trenutka pokretanja.
-- =============================================================================

begin;

insert into public.seasons (id, name, starts_on, ends_on, is_current, is_demo) values
  ('00000000-0000-4000-8000-000000000001', 'DEMO sezona',
    (current_date - interval '3 months')::date, (current_date + interval '6 months')::date,
    true, true);

insert into public.categories (id, name, slug, is_youth, sort_order, is_demo) values
  ('00000000-0000-4000-8001-000000000001', 'Seniori', 'seniori', false, 1, true),
  ('00000000-0000-4000-8001-000000000002', 'Juniori', 'juniori', true, 2, true);

insert into public.teams (id, season_id, category_id, name, slug, description, is_primary, sort_order, is_demo) values
  ('00000000-0000-4000-8002-000000000001', '00000000-0000-4000-8000-000000000001',
    '00000000-0000-4000-8001-000000000001', 'Seniori (DEMO)', 'seniori',
    'DEMO opis seniorske momčadi. Primjerni tekst za prikaz izgleda.', true, 1, true),
  ('00000000-0000-4000-8002-000000000002', '00000000-0000-4000-8000-000000000001',
    '00000000-0000-4000-8001-000000000002', 'Juniori (DEMO)', 'juniori',
    'DEMO opis juniorske momčadi. Primjerni tekst za prikaz izgleda.', false, 2, true);

-- Seniori: punoljetni DEMO igrači s javnim profilom
insert into public.players (id, first_name, last_name, slug, is_minor, position, height_cm, bio, public_profile, is_demo)
select
  ('00000000-0000-4000-8003-0000000000' || lpad(n::text, 2, '0'))::uuid,
  'Demo', 'Igrač ' || n, 'demo-igrac-' || n, false,
  (array['Bek', 'Krilo', 'Krilni centar', 'Centar', 'Organizator igre'])[1 + (n % 5)],
  185 + (n * 2), 'DEMO biografija – primjerni tekst.', true, true
from generate_series(1, 10) as n;

insert into public.team_players (team_id, player_id, jersey_number, is_captain)
select '00000000-0000-4000-8002-000000000001',
  ('00000000-0000-4000-8003-0000000000' || lpad(n::text, 2, '0'))::uuid,
  n + 3, n = 1
from generate_series(1, 10) as n;

-- Juniori: DEMO maloljetnici BEZ privole (prikaz maskiranja: "Demo J.", bez fotografije)
insert into public.players (id, first_name, last_name, slug, is_minor, position, public_profile, photo_consent, is_demo)
select
  ('00000000-0000-4000-8003-0000000001' || lpad(n::text, 2, '0'))::uuid,
  'Demo', 'Junior ' || n, 'demo-junior-' || n, true, 'Bek', true, 'none', true
from generate_series(1, 5) as n;

insert into public.team_players (team_id, player_id, jersey_number)
select '00000000-0000-4000-8002-000000000002',
  ('00000000-0000-4000-8003-0000000001' || lpad(n::text, 2, '0'))::uuid, n + 3
from generate_series(1, 5) as n;

insert into public.staff_members (id, full_name, bio, is_demo) values
  ('00000000-0000-4000-8004-000000000001', 'Demo Trener', 'DEMO trener – primjerni podatak.', true);
insert into public.team_staff (team_id, staff_id, role_title) values
  ('00000000-0000-4000-8002-000000000001', '00000000-0000-4000-8004-000000000001', 'Glavni trener');

insert into public.competitions (id, season_id, name, short_name, kind, is_demo) values
  ('00000000-0000-4000-8005-000000000001', '00000000-0000-4000-8000-000000000001',
    'DEMO liga', 'DEMO', 'liga', true);

insert into public.venues (id, name, city, is_demo) values
  ('00000000-0000-4000-8006-000000000001', 'DEMO dvorana', 'Koprivnica', true),
  ('00000000-0000-4000-8006-000000000002', 'DEMO gostujuća dvorana', 'Demo grad', true);

insert into public.opponents (id, name, short_name, city, is_demo) values
  ('00000000-0000-4000-8007-000000000001', 'Demo protivnik A', 'DPA', 'Demo grad', true),
  ('00000000-0000-4000-8007-000000000002', 'Demo protivnik B', 'DPB', 'Demo grad', true),
  ('00000000-0000-4000-8007-000000000003', 'Demo protivnik C', 'DPC', 'Demo grad', true),
  ('00000000-0000-4000-8007-000000000004', 'Demo protivnik D', 'DPD', 'Demo grad', true);

-- Utakmice seniora: 4 odigrane (3 pobjede, 1 poraz) i 3 nadolazeće
insert into public.matches (team_id, competition_id, opponent_id, venue_id, is_home, starts_at, status, round, our_score, opponent_score, is_demo) values
  ('00000000-0000-4000-8002-000000000001', '00000000-0000-4000-8005-000000000001', '00000000-0000-4000-8007-000000000001', '00000000-0000-4000-8006-000000000001', true,  date_trunc('day', now()) - interval '28 days' + interval '19 hours', 'finished', '1. kolo', 84, 76, true),
  ('00000000-0000-4000-8002-000000000001', '00000000-0000-4000-8005-000000000001', '00000000-0000-4000-8007-000000000002', '00000000-0000-4000-8006-000000000002', false, date_trunc('day', now()) - interval '21 days' + interval '19 hours', 'finished', '2. kolo', 71, 79, true),
  ('00000000-0000-4000-8002-000000000001', '00000000-0000-4000-8005-000000000001', '00000000-0000-4000-8007-000000000003', '00000000-0000-4000-8006-000000000001', true,  date_trunc('day', now()) - interval '14 days' + interval '19 hours', 'finished', '3. kolo', 92, 88, true),
  ('00000000-0000-4000-8002-000000000001', '00000000-0000-4000-8005-000000000001', '00000000-0000-4000-8007-000000000004', '00000000-0000-4000-8006-000000000002', false, date_trunc('day', now()) - interval '7 days'  + interval '19 hours', 'finished', '4. kolo', 80, 77, true),
  ('00000000-0000-4000-8002-000000000001', '00000000-0000-4000-8005-000000000001', '00000000-0000-4000-8007-000000000001', '00000000-0000-4000-8006-000000000002', false, date_trunc('day', now()) + interval '5 days'  + interval '19 hours', 'scheduled', '5. kolo', null, null, true),
  ('00000000-0000-4000-8002-000000000001', '00000000-0000-4000-8005-000000000001', '00000000-0000-4000-8007-000000000002', '00000000-0000-4000-8006-000000000001', true,  date_trunc('day', now()) + interval '12 days' + interval '19 hours', 'scheduled', '6. kolo', null, null, true),
  ('00000000-0000-4000-8002-000000000001', '00000000-0000-4000-8005-000000000001', '00000000-0000-4000-8007-000000000003', '00000000-0000-4000-8006-000000000002', false, date_trunc('day', now()) + interval '19 days' + interval '19 hours', 'scheduled', '7. kolo', null, null, true);

-- Juniori: jedna odigrana i jedna nadolazeća
insert into public.matches (team_id, competition_id, opponent_id, venue_id, is_home, starts_at, status, our_score, opponent_score, is_demo) values
  ('00000000-0000-4000-8002-000000000002', null, '00000000-0000-4000-8007-000000000003', '00000000-0000-4000-8006-000000000001', true, date_trunc('day', now()) - interval '10 days' + interval '17 hours', 'finished', 65, 70, true),
  ('00000000-0000-4000-8002-000000000002', null, '00000000-0000-4000-8007-000000000004', '00000000-0000-4000-8006-000000000001', true, date_trunc('day', now()) + interval '9 days'  + interval '17 hours', 'scheduled', null, null, true);

-- Tablica DEMO lige (ručni unos)
insert into public.standings_entries (competition_id, position, team_name, played, wins, losses, points_for, points_against, league_points, is_our_team, is_demo) values
  ('00000000-0000-4000-8005-000000000001', 1, 'Demo protivnik B', 4, 4, 0, 330, 290, 8, false, true),
  ('00000000-0000-4000-8005-000000000001', 2, 'KK Koprivnica (DEMO)', 4, 3, 1, 327, 320, 7, true, true),
  ('00000000-0000-4000-8005-000000000001', 3, 'Demo protivnik A', 4, 2, 2, 300, 305, 6, false, true),
  ('00000000-0000-4000-8005-000000000001', 4, 'Demo protivnik C', 4, 1, 3, 310, 330, 5, false, true),
  ('00000000-0000-4000-8005-000000000001', 5, 'Demo protivnik D', 4, 0, 4, 280, 312, 4, false, true);

insert into public.news_articles (title, slug, excerpt, status, published_at, team_id, is_demo) values
  ('DEMO: Primjer vijesti s utakmice', 'demo-primjer-vijesti-s-utakmice',
    'DEMO sažetak vijesti. Primjerni tekst za prikaz izgleda stranice.',
    'published', now() - interval '6 days', '00000000-0000-4000-8002-000000000001', true),
  ('DEMO: Primjer najave utakmice', 'demo-primjer-najave-utakmice',
    'DEMO najava. Primjerni tekst za prikaz izgleda stranice.',
    'published', now() - interval '2 days', '00000000-0000-4000-8002-000000000001', true),
  ('DEMO: Primjer vijesti iz omladinske škole', 'demo-primjer-vijesti-omladinska-skola',
    'DEMO vijest o mlađim kategorijama. Primjerni tekst.',
    'published', now() - interval '1 day', '00000000-0000-4000-8002-000000000002', true),
  ('DEMO: Nacrt vijesti (nije objavljen)', 'demo-nacrt-vijesti',
    'Ovaj nacrt ne smije biti vidljiv javnosti.', 'draft', null, null, true);

insert into public.galleries (title, slug, description, event_date, status, is_demo) values
  ('DEMO galerija', 'demo-galerija', 'DEMO galerija bez fotografija (fotografije dolaze u fazi 5).',
    current_date - 14, 'published', true);

insert into public.sponsors (name, tier, description, sort_order, is_demo) values
  ('DEMO generalni sponzor', 'generalni', 'Primjerni sponzor za prikaz izgleda.', 1, true),
  ('DEMO zlatni sponzor', 'zlatni', 'Primjerni sponzor za prikaz izgleda.', 2, true),
  ('DEMO partner', 'partner', 'Primjerni partner za prikaz izgleda.', 3, true);

insert into public.history_entries (year, title, body, status, sort_order, is_demo) values
  (null, 'DEMO: Primjer povijesnog zapisa',
    'DEMO tekst. Stvarnu povijest kluba upisat će djelatnici kluba.', 'published', 1, true);

commit;
