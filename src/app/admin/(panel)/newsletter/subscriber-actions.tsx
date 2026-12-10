"use client";

import { ActionForm, FormMessage, SubmitButton } from "@/components/admin/form";
import { deleteSubscriber, purgeStalePending } from "./actions";

export function DeleteSubscriber({ id, email }: { id: string; email: string }) {
  return (
    <ActionForm
      action={deleteSubscriber.bind(null, id)}
      confirm={`Trajno obrisati adresu ${email}? Radnja se ne može poništiti.`}
      className="flex items-center justify-end gap-2"
    >
      <FormMessage />
      <SubmitButton variant="danger" className="h-9 px-4">
        Obriši<span className="sr-only"> {email}</span>
      </SubmitButton>
    </ActionForm>
  );
}

export function PurgePending() {
  return (
    <ActionForm
      action={purgeStalePending}
      confirm="Obrisati nepotvrđene prijave starije od 7 dana?"
      className="flex flex-wrap items-center gap-3"
    >
      <SubmitButton variant="secondary">Očisti nepotvrđene (7+ dana)</SubmitButton>
      <FormMessage />
    </ActionForm>
  );
}
