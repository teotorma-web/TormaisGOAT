"use client";

import { useState } from "react";
import {
  ActionForm,
  FieldGroup,
  FormMessage,
  SelectField,
  SubmitButton,
  TextArea,
  TextField,
} from "@/components/admin/form";
import { ImageField } from "@/components/admin/image-field";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import type { Option } from "@/lib/admin/options";
import { deleteNews, saveNews } from "./actions";

export type NewsValues = {
  id?: string;
  updated_at?: string;
  title?: string;
  slug?: string;
  excerpt?: string | null;
  content?: unknown;
  team_id?: string | null;
  cover_image_path?: string | null;
  cover_alt?: string | null;
  status?: string;
  published_at?: string; // datetime-local (zagrebačko vrijeme)
};

const statusOptions = [
  { value: "draft", label: "Nacrt (nije javno)" },
  { value: "published", label: "Objavljeno" },
  { value: "archived", label: "Arhivirano (nije javno)" },
];

export function NewsForm({ values, teams }: { values: NewsValues; teams: Option[] }) {
  const [status, setStatus] = useState(values.status ?? "draft");

  return (
    <div className="flex flex-col gap-6">
      <ActionForm
        action={saveNews.bind(null, values.id ?? null)}
        version={values.updated_at}
        className="flex flex-col gap-6"
      >
        <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
          <div className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
            <TextField name="title" label="Naslov" required defaultValue={values.title ?? ""} />
            <TextArea
              name="excerpt"
              label="Sažetak"
              rows={3}
              hint="Kratki uvod (1–2 rečenice). Prikazuje se na popisu vijesti i u tražilicama."
              defaultValue={values.excerpt ?? ""}
            />
            <RichTextEditor name="content" label="Tekst članka" initialContent={values.content} />
            <div className="grid gap-4 border-t border-neutral-100 pt-4 sm:grid-cols-2">
              <ImageField
                name="cover_image_path"
                label="Naslovna fotografija"
                folder="vijesti"
                current={values.cover_image_path}
                hint="Vodoravna fotografija (16:9). Prikazuje se na popisu vijesti i pri dijeljenju."
              />
              <TextField
                name="cover_alt"
                label="Opis fotografije (alt)"
                defaultValue={values.cover_alt ?? ""}
                hint="Što je na fotografiji. Bez imena maloljetnika."
                className="sm:col-span-2"
              />
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <FieldGroup legend="Objava" className="[&>div]:grid-cols-1">
              <SelectField
                name="status"
                label="Status"
                required
                options={statusOptions}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              />
              <TextField
                name="published_at"
                label="Datum objave"
                type="datetime-local"
                defaultValue={values.published_at ?? ""}
                hint={
                  status === "published"
                    ? "Prazno = objavi odmah. Budući datum = vijest postaje javna tada."
                    : "Popunjava se kod objave."
                }
              />
              <SelectField
                name="team_id"
                label="Momčad"
                options={teams}
                placeholder="— općenito / klub —"
                defaultValue={values.team_id ?? ""}
              />
              <TextField
                name="slug"
                label="Adresa (slug)"
                defaultValue={values.slug ?? ""}
                hint="Prazno = napravi iz naslova. Mijenjanje adrese objavljene vijesti kvari postojeće poveznice."
              />
            </FieldGroup>
            <FormMessage />
            <SubmitButton>{values.id ? "Spremi" : "Spremi vijest"}</SubmitButton>
          </div>
        </div>
      </ActionForm>

      {values.id && (
        <ActionForm
          action={deleteNews.bind(null, values.id)}
          confirm="Obrisati ovu vijest? Ova radnja se ne može poništiti."
          className="flex flex-col items-start gap-3 border-t border-neutral-200 pt-6"
        >
          <FormMessage />
          <SubmitButton variant="danger">Obriši vijest</SubmitButton>
        </ActionForm>
      )}
    </div>
  );
}
