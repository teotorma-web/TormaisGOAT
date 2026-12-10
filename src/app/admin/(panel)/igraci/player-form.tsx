"use client";

import {
  ActionForm,
  Checkbox,
  FieldGroup,
  FormMessage,
  SubmitButton,
  TextArea,
  TextField,
} from "@/components/admin/form";
import { deletePlayer, savePlayer } from "./actions";

export type PlayerValues = {
  id?: string;
  updated_at?: string;
  first_name?: string;
  last_name?: string;
  slug?: string;
  position?: string | null;
  height_cm?: number | null;
  birth_date?: string | null;
  is_minor?: boolean;
  public_profile?: boolean;
  bio?: string | null;
};

export function PlayerForm({ values }: { values: PlayerValues }) {
  return (
    <div className="flex flex-col gap-6">
      <ActionForm
        action={savePlayer.bind(null, values.id ?? null)}
        version={values.updated_at}
        className="flex flex-col gap-6"
      >
        <FieldGroup legend="Osnovni podaci">
          <TextField
            name="first_name"
            label="Ime"
            required
            defaultValue={values.first_name ?? ""}
          />
          <TextField
            name="last_name"
            label="Prezime"
            required
            defaultValue={values.last_name ?? ""}
          />
          <TextField
            name="position"
            label="Pozicija"
            placeholder="npr. bek, krilo, centar"
            defaultValue={values.position ?? ""}
          />
          <TextField
            name="height_cm"
            label="Visina (cm)"
            type="number"
            inputMode="numeric"
            min={100}
            max={250}
            defaultValue={values.height_cm ?? ""}
          />
          <TextArea
            name="bio"
            label="Kratka biografija"
            hint="Prikazuje se samo za punoljetne igrače s javnim profilom."
            defaultValue={values.bio ?? ""}
            className="sm:col-span-2"
          />
        </FieldGroup>

        <FieldGroup legend="Privatnost">
          <TextField
            name="birth_date"
            label="Datum rođenja"
            type="date"
            defaultValue={values.birth_date ?? ""}
            hint="Nikad se ne prikazuje javno. Služi za automatsku zaštitu maloljetnika."
          />
          <TextField
            name="slug"
            label="Adresa profila (slug)"
            defaultValue={values.slug ?? ""}
            hint="Prazno = napravi iz imena i prezimena."
          />
          <Checkbox
            name="is_minor"
            label="Maloljetan igrač"
            defaultChecked={values.is_minor ?? true}
            hint="Javno: samo ime i inicijal prezimena, bez biografije i zasebnog profila. Fotografija samo uz privolu roditelja."
          />
          <Checkbox
            name="public_profile"
            label="Prikaži igrača na stranici"
            defaultChecked={values.public_profile ?? false}
            hint="Bez ove oznake igrač se ne prikazuje javno, čak ni na popisu momčadi."
          />
        </FieldGroup>

        <FormMessage />
        <div>
          <SubmitButton>{values.id ? "Spremi promjene" : "Dodaj igrača"}</SubmitButton>
        </div>
      </ActionForm>

      {values.id && (
        <ActionForm
          action={deletePlayer.bind(null, values.id)}
          confirm="Obrisati igrača i ukloniti ga iz svih momčadi? Ova radnja se ne može poništiti."
          className="flex flex-col items-start gap-3 border-t border-neutral-200 pt-6"
        >
          <FormMessage />
          <SubmitButton variant="danger">Obriši igrača</SubmitButton>
        </ActionForm>
      )}
    </div>
  );
}
