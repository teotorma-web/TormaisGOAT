-- =============================================================================
-- View-ovi i Row Level Security
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Javni view-ovi za igrače.
-- Namjerno se izvršavaju s pravima vlasnika (bez security_invoker), jer javnost
-- nema pristup tablici players. View sam filtrira i maskira podatke:
--   * prikazuju se samo igrači s public_profile = true
--   * maloljetnici: prezime samo inicijal, bez biografije,
--     fotografija samo uz privolu (photo_consent = 'granted')
--   * datum rođenja i podaci o privoli nikad nisu javni
-- ---------------------------------------------------------------------------
create view public.public_players as
select
  p.id,
  p.slug,
  p.first_name,
  case when p.is_minor then left(p.last_name, 1) || '.' else p.last_name end as last_name,
  p.is_minor,
  p.position,
  p.height_cm,
  case when p.is_minor then null else p.bio end as bio,
  case
    when not p.is_minor or p.photo_consent = 'granted' then p.photo_path
  end as photo_path,
  p.is_demo
from public.players p
where p.public_profile;

create view public.public_roster as
select
  tp.team_id,
  tp.player_id,
  tp.jersey_number,
  tp.is_captain
from public.team_players tp
join public.players p on p.id = tp.player_id
where p.public_profile;

grant select on public.public_players, public.public_roster to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Automatski izračunate pobjede i porazi po momčadi (iz odigranih utakmica).
-- ---------------------------------------------------------------------------
create view public.team_records
with (security_invoker = true) as
select
  t.id as team_id,
  count(m.id)::int as played,
  count(m.id) filter (where m.our_score > m.opponent_score)::int as wins,
  count(m.id) filter (where m.our_score < m.opponent_score)::int as losses,
  coalesce(sum(m.our_score), 0)::int as points_for,
  coalesce(sum(m.opponent_score), 0)::int as points_against,
  (coalesce(sum(m.our_score), 0) - coalesce(sum(m.opponent_score), 0))::int as point_diff,
  count(m.id) filter (where m.is_home and m.our_score > m.opponent_score)::int as home_wins,
  count(m.id) filter (where not m.is_home and m.our_score > m.opponent_score)::int as away_wins
from public.teams t
left join public.matches m on m.team_id = t.id and m.status = 'finished'
group by t.id;

-- Sljedeća utakmica glavne seniorske momčadi tekuće sezone (za odbrojavanje).
create view public.next_primary_match
with (security_invoker = true) as
select m.*
from public.matches m
join public.teams t on t.id = m.team_id and t.is_primary
join public.seasons s on s.id = t.season_id and s.is_current
where m.status in ('scheduled', 'live')
  and m.starts_at > now() - interval '3 hours'
order by m.starts_at
limit 1;

grant select on public.team_records, public.next_primary_match to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Potvrdu privole za fotografiju s maloljetnicima smije dati samo urednik/admin
-- (ne fotograf). Bilježi se tko je i kada potvrdio.
-- ---------------------------------------------------------------------------
create or replace function public.guard_photo_consent()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.consent_confirmed and (tg_op = 'INSERT' or not old.consent_confirmed) then
    if auth.uid() is not null and not public.is_editor() then
      raise exception 'Samo urednik ili administrator može potvrditi privolu.';
    end if;
    new.consent_confirmed_by := auth.uid();
    new.consent_confirmed_at := now();
  elsif not new.consent_confirmed then
    new.consent_confirmed_by := null;
    new.consent_confirmed_at := null;
  end if;
  return new;
end;
$$;

create trigger guard_photo_consent
  before insert or update on public.photos
  for each row execute function public.guard_photo_consent();

-- ---------------------------------------------------------------------------
-- RLS: uključeno na svim tablicama
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'site_settings', 'history_entries', 'seasons', 'categories', 'teams',
    'players', 'team_players', 'staff_members', 'team_staff', 'competitions', 'venues',
    'opponents', 'matches', 'standings_entries', 'news_articles', 'galleries', 'photos',
    'sponsors', 'newsletter_subscribers', 'contact_messages', 'audit_log'
  ] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end;
$$;

-- Javno čitljive tablice; pišu samo urednici i administratori.
do $$
declare
  t text;
begin
  foreach t in array array[
    'seasons', 'categories', 'teams', 'staff_members', 'team_staff', 'competitions',
    'venues', 'opponents', 'matches', 'standings_entries'
  ] loop
    execute format('create policy "javno čitanje" on public.%I for select to anon, authenticated using (true)', t);
    execute format('create policy "urednici pišu" on public.%I for insert to authenticated with check (public.is_editor())', t);
    execute format('create policy "urednici mijenjaju" on public.%I for update to authenticated using (public.is_editor()) with check (public.is_editor())', t);
    execute format('create policy "urednici brišu" on public.%I for delete to authenticated using (public.is_editor())', t);
  end loop;

  -- Samo osoblje (javnost koristi public_players / public_roster)
  foreach t in array array['players', 'team_players'] loop
    execute format('create policy "osoblje čita" on public.%I for select to authenticated using (public.is_staff())', t);
    execute format('create policy "urednici pišu" on public.%I for insert to authenticated with check (public.is_editor())', t);
    execute format('create policy "urednici mijenjaju" on public.%I for update to authenticated using (public.is_editor()) with check (public.is_editor())', t);
    execute format('create policy "urednici brišu" on public.%I for delete to authenticated using (public.is_editor())', t);
  end loop;

  -- Sadržaj s nacrtima: javnost vidi samo objavljeno
  foreach t in array array['history_entries', 'news_articles', 'sponsors'] loop
    execute format('create policy "urednici pišu" on public.%I for insert to authenticated with check (public.is_editor())', t);
    execute format('create policy "urednici mijenjaju" on public.%I for update to authenticated using (public.is_editor()) with check (public.is_editor())', t);
    execute format('create policy "urednici brišu" on public.%I for delete to authenticated using (public.is_editor())', t);
  end loop;

  -- Galerije i fotografije uređuje i fotograf
  foreach t in array array['galleries', 'photos'] loop
    execute format('create policy "osoblje piše" on public.%I for insert to authenticated with check (public.is_staff())', t);
    execute format('create policy "osoblje mijenja" on public.%I for update to authenticated using (public.is_staff()) with check (public.is_staff())', t);
    execute format('create policy "osoblje briše" on public.%I for delete to authenticated using (public.is_staff())', t);
  end loop;
end;
$$;

create policy "objavljeno ili urednik" on public.history_entries
  for select to anon, authenticated
  using (status = 'published' or public.is_editor());

create policy "objavljeno ili urednik" on public.news_articles
  for select to anon, authenticated
  using ((status = 'published' and published_at <= now()) or public.is_editor());

create policy "aktivni ili urednik" on public.sponsors
  for select to anon, authenticated
  using (active or public.is_editor());

create policy "objavljeno ili osoblje" on public.galleries
  for select to anon, authenticated
  using (status = 'published' or public.is_staff());

-- Fotografija je javna samo ako je galerija objavljena i, ako su na njoj
-- maloljetnici, privola je potvrđena.
create policy "javne fotografije ili osoblje" on public.photos
  for select to anon, authenticated
  using (
    public.is_staff()
    or (
      (not contains_minors or consent_confirmed)
      and exists (
        select 1 from public.galleries g
        where g.id = gallery_id and g.status = 'published'
      )
    )
  );

-- Postavke kluba: svi čitaju, mijenja samo admin
create policy "javno čitanje" on public.site_settings
  for select to anon, authenticated using (true);
create policy "admin mijenja" on public.site_settings
  for update to authenticated
  using (public.has_role(array['admin']::public.app_role[]))
  with check (public.has_role(array['admin']::public.app_role[]));

-- Profili: svatko vidi svoj; admin vidi sve i dodjeljuje uloge
create policy "vlastiti profil ili admin" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.has_role(array['admin']::public.app_role[]));
create policy "admin mijenja profile" on public.profiles
  for update to authenticated
  using (public.has_role(array['admin']::public.app_role[]))
  with check (public.has_role(array['admin']::public.app_role[]));

-- Newsletter i poruke: upisuje server (service role zaobilazi RLS), čitaju urednici
create policy "urednici čitaju" on public.newsletter_subscribers
  for select to authenticated using (public.is_editor());
create policy "urednici čitaju" on public.contact_messages
  for select to authenticated using (public.is_editor());
create policy "urednici označavaju" on public.contact_messages
  for update to authenticated using (public.is_editor()) with check (public.is_editor());
create policy "urednici brišu" on public.contact_messages
  for delete to authenticated using (public.is_editor());

-- Dnevnik promjena: samo admin čita, nitko ne mijenja
create policy "admin čita" on public.audit_log
  for select to authenticated
  using (public.has_role(array['admin']::public.app_role[]));
