"use client";

import {
  ActionForm,
  Checkbox,
  FieldGroup,
  FormMessage,
  SelectField,
  SubmitButton,
  TextArea,
  TextField,
} from "@/components/admin/form";
import { ImageField } from "@/components/admin/image-field";
import type { Option } from "@/lib/admin/options";
import {
  addStaff,
  addToRoster,
  deleteTeam,
  removeFromRoster,
  removeStaff,
  saveTeam,
  updateRosterEntry,
} from "./actions";

export type TeamValues = {
  id?: string;
  updated_at?: string;
  season_id?: string;
  category_id?: string;
  name?: string;
  slug?: string;
  description?: string | null;
  cover_image_path?: string | null;
  is_primary?: boolean;
  sort_order?: number;
};

export function TeamForm({
  values,
  seasons,
  categories,
}: {
  values: TeamValues;
  seasons: Option[];
  categories: Option[];
}) {
  return (
    <div className="flex flex-col gap-6">
      <ActionForm
        action={saveTeam.bind(null, values.id ?? null)}
        version={values.updated_at}
        className="flex flex-col gap-6"
      >
        <FieldGroup legend="Momčad">
          <TextField name="name" label="Naziv" required defaultValue={values.name ?? ""} />
          <SelectField
            name="category_id"
            label="Kategorija"
            required
            options={categories}
            placeholder="— odaberite —"
            defaultValue={values.category_id ?? ""}
          />
          <SelectField
            name="season_id"
            label="Sezona"
            required
            options={seasons}
            defaultValue={values.season_id ?? seasons[0]?.value}
          />
          <TextField
            name="slug"
            label="Adresa (slug)"
            defaultValue={values.slug ?? ""}
            hint="Prazno = napravi iz naziva (npr. seniori)."
          />
          <TextField
            name="sort_order"
            label="Redoslijed"
            type="number"
            min={0}
            max={999}
            defaultValue={values.sort_order ?? 0}
          />
          <Checkbox
            name="is_primary"
            label="Prva (seniorska) momčad"
            defaultChecked={values.is_primary ?? false}
            hint="Njezina sljedeća utakmica prikazuje se s odbrojavanjem na početnoj."
            className="sm:mt-7"
          />
          <TextArea
            name="description"
            label="Opis"
            defaultValue={values.description ?? ""}
            className="sm:col-span-2"
          />
          <ImageField
            name="cover_image_path"
            label="Fotografija momčadi"
            folder="momcadi"
            current={values.cover_image_path}
            hint="Zajednička fotografija momčadi (vodoravna). Za mlađe kategorije samo uz privolu svih roditelja."
          />
        </FieldGroup>
        <FormMessage />
        <div>
          <SubmitButton>{values.id ? "Spremi momčad" : "Dodaj momčad"}</SubmitButton>
        </div>
      </ActionForm>
      {values.id && (
        <ActionForm
          action={deleteTeam.bind(null, values.id)}
          confirm="Obrisati momčad? Igrači ostaju u bazi, ali se uklanjaju iz ove momčadi."
          className="flex flex-col items-start gap-3 border-t border-neutral-200 pt-6"
        >
          <FormMessage />
          <SubmitButton variant="danger">Obriši momčad</SubmitButton>
        </ActionForm>
      )}
    </div>
  );
}

type RosterRow = {
  player_id: string;
  name: string;
  jersey_number: number | null;
  is_captain: boolean;
  is_minor: boolean;
  public_profile: boolean;
};

export function RosterManager({
  teamId,
  roster,
  available,
}: {
  teamId: string;
  roster: RosterRow[];
  available: Option[];
}) {
  return (
    <div className="flex flex-col gap-4">
      {roster.length ? (
        <ul className="divide-y divide-neutral-100 rounded-2xl border border-neutral-200 bg-white">
          {roster.map((r) => (
            <li key={r.player_id} className="flex flex-wrap items-end gap-4 px-5 py-4">
              <div className="min-w-48 flex-1">
                <p className="font-semibold">{r.name}</p>
                <p className="text-xs text-neutral-600">
                  {r.is_minor ? "Maloljetan · " : ""}
                  {r.public_profile ? "javno" : "skriven (uključite u profilu igrača)"}
                </p>
              </div>
              <ActionForm
                action={updateRosterEntry.bind(null, teamId, r.player_id)}
                className="flex flex-wrap items-end gap-3"
              >
                <TextField
                  name="jersey_number"
                  label="Broj"
                  type="number"
                  min={0}
                  max={99}
                  defaultValue={r.jersey_number ?? ""}
                  className="w-20"
                />
                <Checkbox
                  name="is_captain"
                  label="Kapetan"
                  defaultChecked={r.is_captain}
                  className="mb-2.5"
                />
                <SubmitButton variant="secondary">Spremi</SubmitButton>
                <FormMessage className="basis-full" />
              </ActionForm>
              <ActionForm
                action={removeFromRoster.bind(null, teamId, r.player_id)}
                confirm={`Ukloniti igrača ${r.name} iz momčadi?`}
              >
                <SubmitButton variant="danger">Ukloni</SubmitButton>
                <FormMessage />
              </ActionForm>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-dashed border-neutral-300 bg-white p-6 text-center text-neutral-600">
          U momčadi još nema igrača.
        </p>
      )}

      <ActionForm
        action={addToRoster.bind(null, teamId)}
        resetOnSuccess
        className="grid gap-4 rounded-2xl border border-green-700/30 bg-white p-5 sm:grid-cols-[1fr_6rem_auto_auto] sm:items-end"
      >
        <SelectField
          name="player_id"
          label="Dodaj igrača"
          options={available}
          placeholder={
            available.length ? "— odaberite igrača —" : "— svi igrači su već u momčadi —"
          }
          defaultValue=""
        />
        <TextField name="jersey_number" label="Broj" type="number" min={0} max={99} />
        <Checkbox name="is_captain" label="Kapetan" className="mb-2.5" />
        <SubmitButton>Dodaj</SubmitButton>
        <FormMessage className="sm:col-span-4" />
      </ActionForm>
    </div>
  );
}

type StaffRow = { staff_id: string; name: string; role_title: string };

export function StaffManager({
  teamId,
  staff,
  available,
}: {
  teamId: string;
  staff: StaffRow[];
  available: Option[];
}) {
  return (
    <div className="flex flex-col gap-4">
      {staff.length > 0 && (
        <ul className="divide-y divide-neutral-100 rounded-2xl border border-neutral-200 bg-white">
          {staff.map((s) => (
            <li
              key={s.staff_id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
            >
              <span>
                <span className="font-semibold">{s.name}</span>{" "}
                <span className="text-sm text-neutral-600">· {s.role_title}</span>
              </span>
              <ActionForm
                action={removeStaff.bind(null, teamId, s.staff_id)}
                confirm={`Ukloniti ${s.name} iz stožera momčadi?`}
                className="flex items-center gap-3"
              >
                <FormMessage />
                <SubmitButton variant="danger">Ukloni</SubmitButton>
              </ActionForm>
            </li>
          ))}
        </ul>
      )}
      <ActionForm
        action={addStaff.bind(null, teamId)}
        resetOnSuccess
        className="grid gap-4 rounded-2xl border border-green-700/30 bg-white p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      >
        <SelectField
          name="staff_id"
          label="Dodaj člana stožera"
          options={available}
          placeholder="— odaberite —"
          defaultValue=""
          hint="Nove osobe dodajte u Šifrarnici → Stručni stožer."
        />
        <TextField name="role_title" label="Uloga" placeholder="npr. Glavni trener" />
        <SubmitButton>Dodaj</SubmitButton>
        <FormMessage className="sm:col-span-3" />
      </ActionForm>
    </div>
  );
}
