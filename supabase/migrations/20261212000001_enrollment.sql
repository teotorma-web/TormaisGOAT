-- ---------------------------------------------------------------------------
-- Upis u školu košarke
-- Upiti za upis spremaju se uz kontakt poruke (isti pretinac u adminu, ista
-- pravila pristupa), uz oznaku vrste. O djetetu se bilježi samo dobna skupina.
-- ---------------------------------------------------------------------------
alter table public.contact_messages
  add column kind text not null default 'kontakt' check (kind in ('kontakt', 'upis')),
  add column phone text check (phone is null or char_length(phone) <= 30),
  add column age_group text check (age_group is null or char_length(age_group) <= 40);

create index contact_messages_kind_idx on public.contact_messages (kind, created_at desc);

-- Termini treninga, lokacija i ostale informacije o upisu – unosi klub u adminu.
alter table public.site_settings
  add column enrollment_info text check (enrollment_info is null or char_length(enrollment_info) <= 4000);
