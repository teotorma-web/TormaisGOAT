"use client";

import {
  ActionForm,
  FormMessage,
  SelectField,
  SubmitButton,
  TextField,
} from "@/components/admin/form";
import { saveUser } from "./actions";

const roles = [
  { value: "", label: "Bez pristupa" },
  { value: "admin", label: "Administrator – sve, uključujući korisnike" },
  { value: "urednik", label: "Urednik – sav sadržaj" },
  { value: "fotograf", label: "Fotograf – galerije (faza 5)" },
];

export function UserRow({
  id,
  email,
  fullName,
  role,
  isSelf,
}: {
  id: string;
  email: string;
  fullName: string | null;
  role: string | null;
  isSelf: boolean;
}) {
  return (
    <li className="rounded-2xl border border-neutral-200 bg-white p-5">
      <p className="mb-3 font-semibold">
        {email || "(e-mail nije dostupan)"}{" "}
        {isSelf && <span className="text-sm font-normal text-neutral-600">· vi</span>}
      </p>
      <ActionForm
        action={saveUser.bind(null, id)}
        className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      >
        <TextField name="full_name" label="Ime i prezime" defaultValue={fullName ?? ""} />
        <SelectField name="role" label="Uloga" options={roles} defaultValue={role ?? ""} />
        <SubmitButton variant="secondary">Spremi</SubmitButton>
        <FormMessage className="sm:col-span-3" />
      </ActionForm>
    </li>
  );
}
