-- =============================================================================
-- Brisanje SVIH DEMO podataka prije lansiranja stranice.
-- Briše samo zapise s is_demo = true; stvarni sadržaj ostaje netaknut.
-- Pokreće se ručno u Supabase SQL editoru. Prije toga napravite backup.
-- =============================================================================

begin;

delete from public.news_articles     where is_demo;
delete from public.photos            where is_demo;
delete from public.galleries         where is_demo;
delete from public.matches           where is_demo;
delete from public.standings_entries where is_demo;
delete from public.competitions      where is_demo;
delete from public.players           where is_demo;  -- briše i roster (cascade)
delete from public.staff_members     where is_demo;  -- briše i team_staff (cascade)
delete from public.teams             where is_demo;
delete from public.categories        where is_demo;
delete from public.seasons           where is_demo;
delete from public.opponents         where is_demo;
delete from public.venues            where is_demo;
delete from public.sponsors          where is_demo;
delete from public.history_entries   where is_demo;

commit;
