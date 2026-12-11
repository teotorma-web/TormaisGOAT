"use client";

import {
  ActionForm,
  FieldGroup,
  FormMessage,
  SubmitButton,
  TextArea,
  TextField,
} from "@/components/admin/form";
import { saveSettings } from "./actions";

export type SettingsValues = {
  club_name: string;
  founded_year: number | null;
  address: string | null;
  email: string | null;
  phone: string | null;
  home_venue: string | null;
  enrollment_info: string | null;
  social: Record<string, string>;
};

export function SettingsForm({ values }: { values: SettingsValues }) {
  return (
    <ActionForm action={saveSettings} className="flex flex-col gap-6">
      <FieldGroup legend="Klub">
        <TextField name="club_name" label="Naziv kluba" required defaultValue={values.club_name} />
        <TextField
          name="founded_year"
          label="Godina osnutka"
          type="number"
          min={1900}
          max={2100}
          defaultValue={values.founded_year ?? ""}
        />
        <TextField
          name="home_venue"
          label="Domaća dvorana"
          defaultValue={values.home_venue ?? ""}
          className="sm:col-span-2"
        />
      </FieldGroup>
      <FieldGroup legend="Kontakt (prikazuje se na stranici Kontakt)">
        <TextArea
          name="address"
          label="Adresa"
          rows={3}
          defaultValue={values.address ?? ""}
          className="sm:col-span-2"
        />
        <TextField name="email" label="E-mail" type="email" defaultValue={values.email ?? ""} />
        <TextField
          name="phone"
          label="Telefon"
          type="tel"
          placeholder="+385 …"
          defaultValue={values.phone ?? ""}
        />
      </FieldGroup>
      <FieldGroup legend="Upis u školu košarke (prikazuje se na stranici Upiši dijete)">
        <TextArea
          name="enrollment_info"
          label="Termini treninga, dvorana, članarina"
          rows={6}
          placeholder={
            "npr.\nU8 i U10: ponedjeljak i srijeda 17:00–18:00\nU12: utorak i četvrtak 18:00–19:30"
          }
          defaultValue={values.enrollment_info ?? ""}
          className="sm:col-span-2"
        />
      </FieldGroup>
      <FieldGroup legend="Društvene mreže">
        {(["facebook", "instagram", "youtube", "tiktok"] as const).map((k) => (
          <TextField
            key={k}
            name={k}
            label={k[0].toUpperCase() + k.slice(1)}
            type="url"
            placeholder="https://"
            defaultValue={values.social[k] ?? ""}
          />
        ))}
      </FieldGroup>
      <FormMessage />
      <div>
        <SubmitButton>Spremi podatke kluba</SubmitButton>
      </div>
    </ActionForm>
  );
}
