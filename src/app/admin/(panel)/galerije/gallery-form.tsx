"use client";

import {
  ActionForm,
  FieldGroup,
  FormMessage,
  SelectField,
  SubmitButton,
  TextArea,
  TextField,
} from "@/components/admin/form";
import type { Option } from "@/lib/admin/options";
import { deleteGallery, saveGallery } from "./actions";

export type GalleryValues = {
  id?: string;
  updated_at?: string;
  title?: string;
  slug?: string;
  description?: string | null;
  event_date?: string | null;
  team_id?: string | null;
  status?: string;
};

const statusOptions = [
  { value: "draft", label: "Nacrt (nije javno)" },
  { value: "published", label: "Objavljeno" },
  { value: "archived", label: "Arhivirano (nije javno)" },
];

export function GalleryForm({
  values,
  teams,
  canPublish,
}: {
  values: GalleryValues;
  teams: Option[];
  canPublish: boolean;
}) {
  return (
    <div className="flex flex-col gap-6">
      <ActionForm
        action={saveGallery.bind(null, values.id ?? null)}
        version={values.updated_at}
        className="flex flex-col gap-6"
      >
        <FieldGroup legend="Galerija">
          <TextField name="title" label="Naslov" required defaultValue={values.title ?? ""} />
          <TextField
            name="event_date"
            label="Datum događaja"
            type="date"
            defaultValue={values.event_date ?? ""}
          />
          <SelectField
            name="team_id"
            label="Momčad"
            options={teams}
            placeholder="— općenito / klub —"
            defaultValue={values.team_id ?? ""}
          />
          {canPublish ? (
            <SelectField
              name="status"
              label="Status"
              options={statusOptions}
              defaultValue={values.status ?? "draft"}
            />
          ) : (
            <p className="self-end text-sm text-neutral-600">
              Status: {statusOptions.find((o) => o.value === (values.status ?? "draft"))?.label}.
              Objavu odobrava urednik.
            </p>
          )}
          <TextField
            name="slug"
            label="Adresa (slug)"
            defaultValue={values.slug ?? ""}
            hint="Prazno = napravi iz naslova."
          />
          <TextArea
            name="description"
            label="Opis"
            rows={3}
            defaultValue={values.description ?? ""}
            className="sm:col-span-2"
          />
        </FieldGroup>
        <FormMessage />
        <div>
          <SubmitButton>{values.id ? "Spremi galeriju" : "Napravi galeriju"}</SubmitButton>
        </div>
      </ActionForm>

      {values.id && canPublish && (
        <ActionForm
          action={deleteGallery.bind(null, values.id)}
          confirm="Obrisati galeriju i SVE njezine fotografije? Ova radnja se ne može poništiti."
          className="flex flex-col items-start gap-3 border-t border-neutral-200 pt-6"
        >
          <FormMessage />
          <SubmitButton variant="danger">Obriši galeriju</SubmitButton>
        </ActionForm>
      )}
    </div>
  );
}
