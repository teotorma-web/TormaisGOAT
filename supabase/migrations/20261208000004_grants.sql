-- =============================================================================
-- Eksplicitna prava pristupa (GRANT).
-- Novi Supabase projekti ne izlažu tablice automatski ulogama anon/authenticated,
-- pa se prava daju izričito. RLS pravila (migracija 0002) i dalje odlučuju
-- koje retke tko smije vidjeti ili mijenjati.
-- Javnost (anon) dobiva SAMO čitanje javnih tablica; players, team_players,
-- profili, newsletter, poruke i dnevnik nisu joj dostupni ni na razini tablice.
-- =============================================================================

grant usage on schema public to anon, authenticated, service_role;

-- Javno čitljive tablice
grant select on
  public.site_settings, public.history_entries, public.seasons, public.categories,
  public.teams, public.staff_members, public.team_staff, public.competitions,
  public.venues, public.opponents, public.matches, public.standings_entries,
  public.news_articles, public.galleries, public.photos, public.sponsors
to anon, authenticated;

-- View-ovi
grant select on
  public.public_players, public.public_roster, public.team_records, public.next_primary_match
to anon, authenticated;

-- Osoblje (prijavljeni): pisanje sadržaja; RLS ograničava po ulozi
grant insert, update, delete on
  public.history_entries, public.seasons, public.categories, public.teams,
  public.staff_members, public.team_staff, public.competitions, public.venues,
  public.opponents, public.matches, public.standings_entries, public.news_articles,
  public.galleries, public.photos, public.sponsors
to authenticated;
grant select, insert, update, delete on public.players, public.team_players to authenticated;
grant update on public.site_settings to authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.newsletter_subscribers, public.audit_log to authenticated;
grant select, update, delete on public.contact_messages to authenticated;

-- Server (service role) – newsletter, kontakt forma, administrativne skripte
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Funkcije koje koriste RLS pravila
grant execute on function
  public.has_role(public.app_role[]), public.is_editor(), public.is_staff()
to anon, authenticated, service_role;
