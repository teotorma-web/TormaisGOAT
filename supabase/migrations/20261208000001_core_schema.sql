-- =============================================================================
-- KK Koprivnica – osnovna shema
-- Pravila projekta:
--   * svaki sadržajni zapis ima is_demo (primjerni sadržaj se briše prije lansiranja)
--   * podaci o maloljetnicima su zaštićeni: javnost ih vidi samo kroz maskirane view-ove
--   * ništa se ne izmišlja: postavke kluba su prazne dok ih klub ne upiše
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Enumi
-- ---------------------------------------------------------------------------
create type public.app_role as enum ('admin', 'urednik', 'fotograf');
create type public.publish_status as enum ('draft', 'published', 'archived');
create type public.match_status as enum ('scheduled', 'live', 'finished', 'postponed', 'cancelled');
create type public.consent_status as enum ('none', 'pending', 'granted', 'revoked');
create type public.sponsor_tier as enum ('generalni', 'zlatni', 'srebrni', 'partner', 'medijski');
create type public.competition_kind as enum ('liga', 'kup', 'turnir', 'prijateljska');
create type public.subscriber_status as enum ('pending', 'confirmed', 'unsubscribed');

-- ---------------------------------------------------------------------------
-- Pomoćne funkcije
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profili osoblja (1:1 s auth.users). role = null znači: bez pristupa adminu.
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role public.app_role,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Ima li prijavljeni korisnik jednu od zadanih uloga?
create or replace function public.has_role(roles public.app_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = any (roles)
  );
$$;

create or replace function public.is_editor()
returns boolean
language sql
stable
set search_path = ''
as $$
  select public.has_role(array['admin', 'urednik']::public.app_role[]);
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
set search_path = ''
as $$
  select public.has_role(array['admin', 'urednik', 'fotograf']::public.app_role[]);
$$;

-- ---------------------------------------------------------------------------
-- Postavke kluba (jedan redak). Namjerno prazne – upisuje ih klub.
-- ---------------------------------------------------------------------------
create table public.site_settings (
  id smallint primary key default 1 check (id = 1),
  club_name text not null default 'KK Koprivnica',
  founded_year smallint default 1973,
  address text,
  email text,
  phone text,
  home_venue text,
  social_links jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id) values (1);

-- ---------------------------------------------------------------------------
-- Povijest kluba
-- ---------------------------------------------------------------------------
create table public.history_entries (
  id uuid primary key default gen_random_uuid(),
  year smallint,
  title text not null,
  body text,
  image_path text,
  sort_order integer not null default 0,
  status public.publish_status not null default 'draft',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Sezone, kategorije, momčadi
-- ---------------------------------------------------------------------------
create table public.seasons (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,               -- npr. '2026/27'
  starts_on date,
  ends_on date,
  is_current boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_on is null or starts_on is null or ends_on >= starts_on)
);
create unique index seasons_one_current on public.seasons (is_current) where is_current;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,                      -- npr. 'Seniori', 'Juniori', 'U-14'
  slug text not null unique,
  is_youth boolean not null default true,  -- mlađe kategorije = maloljetnici
  sort_order integer not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  season_id uuid not null references public.seasons (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete restrict,
  name text not null,
  slug text not null,
  description text,
  cover_image_path text,
  is_primary boolean not null default false, -- glavna seniorska momčad (odbrojavanje)
  sort_order integer not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (season_id, slug)
);
create unique index teams_one_primary_per_season on public.teams (season_id) where is_primary;
create index teams_category_idx on public.teams (category_id);

-- ---------------------------------------------------------------------------
-- Igrači. Tablica je samo za osoblje; javnost čita view public_players.
-- is_minor je po defaultu TRUE (sigurnija pretpostavka dok osoblje ne potvrdi).
-- ---------------------------------------------------------------------------
create table public.players (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  slug text not null unique,
  birth_date date,                         -- nikad javno
  is_minor boolean not null default true,
  position text,
  height_cm smallint check (height_cm between 100 and 250),
  bio text,
  photo_path text,
  public_profile boolean not null default false,
  -- privola roditelja/skrbnika (obavezna za javnu fotografiju maloljetnika)
  photo_consent public.consent_status not null default 'none',
  consent_given_by text,
  consent_date date,
  consent_scope text,
  consent_document_path text,              -- privatni bucket
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (photo_consent <> 'granted' or consent_date is not null)
);

create table public.team_players (
  team_id uuid not null references public.teams (id) on delete cascade,
  player_id uuid not null references public.players (id) on delete cascade,
  jersey_number smallint check (jersey_number between 0 and 99),
  is_captain boolean not null default false,
  primary key (team_id, player_id)
);
create index team_players_player_idx on public.team_players (player_id);

create table public.staff_members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  photo_path text,
  bio text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.team_staff (
  team_id uuid not null references public.teams (id) on delete cascade,
  staff_id uuid not null references public.staff_members (id) on delete cascade,
  role_title text not null,                -- npr. 'Glavni trener'
  sort_order integer not null default 0,
  primary key (team_id, staff_id)
);

-- ---------------------------------------------------------------------------
-- Natjecanja, dvorane, protivnici, utakmice
-- ---------------------------------------------------------------------------
create table public.competitions (
  id uuid primary key default gen_random_uuid(),
  season_id uuid not null references public.seasons (id) on delete cascade,
  name text not null,
  short_name text,
  kind public.competition_kind not null default 'liga',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.venues (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text,
  address text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.opponents (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  short_name text,
  city text,
  logo_path text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  competition_id uuid references public.competitions (id) on delete set null,
  opponent_id uuid not null references public.opponents (id) on delete restrict,
  venue_id uuid references public.venues (id) on delete set null,
  is_home boolean not null default true,
  starts_at timestamptz not null,
  status public.match_status not null default 'scheduled',
  round text,
  our_score smallint check (our_score >= 0),
  opponent_score smallint check (opponent_score >= 0),
  quarter_scores jsonb,                    -- npr. [[20,18],[15,22],...]
  ticket_url text,
  notes text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- završena utakmica mora imati rezultat; košarka nema neriješeno
  check (status <> 'finished' or (our_score is not null and opponent_score is not null)),
  check (status <> 'finished' or our_score <> opponent_score)
);
create index matches_team_starts_idx on public.matches (team_id, starts_at);
create index matches_starts_idx on public.matches (starts_at);

-- Tablica lige (unosi se ručno; klub ne zna rezultate svih utakmica lige)
create table public.standings_entries (
  id uuid primary key default gen_random_uuid(),
  competition_id uuid not null references public.competitions (id) on delete cascade,
  position smallint not null check (position > 0),
  team_name text not null,
  played smallint not null default 0 check (played >= 0),
  wins smallint not null default 0 check (wins >= 0),
  losses smallint not null default 0 check (losses >= 0),
  points_for integer not null default 0,
  points_against integer not null default 0,
  league_points smallint not null default 0,
  is_our_team boolean not null default false,
  is_demo boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (competition_id, team_name),
  check (wins + losses <= played)
);

-- ---------------------------------------------------------------------------
-- Vijesti
-- ---------------------------------------------------------------------------
create table public.news_articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  content jsonb,                           -- Tiptap dokument
  cover_image_path text,
  cover_alt text,
  status public.publish_status not null default 'draft',
  published_at timestamptz,
  team_id uuid references public.teams (id) on delete set null,
  match_id uuid references public.matches (id) on delete set null,
  contains_minors boolean not null default false,
  author_id uuid references public.profiles (id) on delete set null default auth.uid(),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'published' or published_at is not null)
);
create index news_published_idx on public.news_articles (status, published_at desc);

-- ---------------------------------------------------------------------------
-- Galerije i fotografije
-- ---------------------------------------------------------------------------
create table public.galleries (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  event_date date,
  team_id uuid references public.teams (id) on delete set null,
  status public.publish_status not null default 'draft',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  gallery_id uuid not null references public.galleries (id) on delete cascade,
  storage_path text not null,
  alt text,
  caption text,
  width integer,
  height integer,
  -- zaštita maloljetnika: fotografija s maloljetnicima javna je tek uz potvrđenu privolu
  contains_minors boolean not null default false,
  consent_confirmed boolean not null default false,
  consent_confirmed_by uuid references public.profiles (id) on delete set null,
  consent_confirmed_at timestamptz,
  sort_order integer not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index photos_gallery_idx on public.photos (gallery_id, sort_order);

alter table public.galleries
  add column cover_photo_id uuid references public.photos (id) on delete set null;

-- ---------------------------------------------------------------------------
-- Sponzori
-- ---------------------------------------------------------------------------
create table public.sponsors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tier public.sponsor_tier not null default 'partner',
  logo_path text,
  website_url text,
  description text,
  active boolean not null default true,
  sort_order integer not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Newsletter i kontakt (upisuje samo server preko service role ključa)
-- ---------------------------------------------------------------------------
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  status public.subscriber_status not null default 'pending',
  confirm_token uuid not null default gen_random_uuid(),
  unsubscribe_token uuid not null default gen_random_uuid(),
  consent_at timestamptz not null default now(),
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index newsletter_email_unique on public.newsletter_subscribers (lower(email));

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  message text not null,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Dnevnik promjena (tko je što mijenjao u adminu)
-- ---------------------------------------------------------------------------
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  table_name text not null,
  record_id text,
  changed_at timestamptz not null default now()
);

create or replace function public.write_audit_log()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  rec jsonb := to_jsonb(coalesce(new, old));
begin
  insert into public.audit_log (actor_id, action, table_name, record_id)
  values (auth.uid(), tg_op, tg_table_name, rec ->> 'id');
  return coalesce(new, old);
end;
$$;

-- ---------------------------------------------------------------------------
-- Okidači: updated_at i audit log
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'site_settings', 'history_entries', 'seasons', 'categories', 'teams',
    'players', 'staff_members', 'competitions', 'venues', 'opponents', 'matches',
    'standings_entries', 'news_articles', 'galleries', 'photos', 'sponsors',
    'newsletter_subscribers'
  ] loop
    execute format(
      'create trigger set_updated_at before update on public.%I
         for each row execute function public.set_updated_at()', t);
  end loop;

  foreach t in array array[
    'profiles', 'site_settings', 'history_entries', 'seasons', 'categories', 'teams',
    'players', 'staff_members', 'competitions', 'venues', 'opponents', 'matches',
    'standings_entries', 'news_articles', 'galleries', 'photos', 'sponsors'
  ] loop
    execute format(
      'create trigger audit after insert or update or delete on public.%I
         for each row execute function public.write_audit_log()', t);
  end loop;
end;
$$;
