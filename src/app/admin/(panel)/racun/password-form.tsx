"use client";

import { ActionForm, FormMessage, SubmitButton, TextField } from "@/components/admin/form";
import { changePassword } from "../../auth-actions";

export function PasswordForm() {
  return (
    <ActionForm action={changePassword} resetOnSuccess className="flex max-w-md flex-col gap-4">
      <TextField
        name="password"
        label="Nova lozinka"
        type="password"
        autoComplete="new-password"
        required
        minLength={12}
        hint="Najmanje 12 znakova. Preporučujemo upravitelj lozinki."
      />
      <TextField
        name="confirm"
        label="Ponovite lozinku"
        type="password"
        autoComplete="new-password"
        required
      />
      <FormMessage />
      <div>
        <SubmitButton>Promijeni lozinku</SubmitButton>
      </div>
    </ActionForm>
  );
}
