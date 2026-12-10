"use client";

import { useSearchParams } from "next/navigation";
import { ActionForm, FormMessage, SubmitButton, TextField } from "@/components/admin/form";
import { signIn } from "../auth-actions";

export function LoginForm() {
  const next = useSearchParams().get("next") ?? "";
  return (
    <ActionForm action={signIn} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      <TextField name="email" label="E-mail" type="email" autoComplete="username" required />
      <TextField
        name="password"
        label="Lozinka"
        type="password"
        autoComplete="current-password"
        required
      />
      <FormMessage />
      <SubmitButton className="mt-2">Prijava</SubmitButton>
    </ActionForm>
  );
}
