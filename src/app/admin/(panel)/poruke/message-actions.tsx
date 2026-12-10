"use client";

import { ActionForm, FormMessage, SubmitButton } from "@/components/admin/form";
import { deleteMessage, purgeOldMessages, setHandled } from "./actions";

export function MessageActions({ id, handled }: { id: string; handled: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <ActionForm action={setHandled.bind(null, id, !handled)}>
        <SubmitButton variant="secondary">
          {handled ? "Vrati u neriješene" : "Riješeno"}
        </SubmitButton>
      </ActionForm>
      <ActionForm
        action={deleteMessage.bind(null, id)}
        confirm="Trajno obrisati ovu poruku? Radnja se ne može poništiti."
        className="flex items-center gap-2"
      >
        <SubmitButton variant="danger">Obriši</SubmitButton>
        <FormMessage />
      </ActionForm>
    </div>
  );
}

export function PurgeOld() {
  return (
    <ActionForm
      action={purgeOldMessages}
      confirm="Trajno obrisati sve riješene poruke starije od 12 mjeseci?"
      className="flex flex-wrap items-center gap-3"
    >
      <SubmitButton variant="secondary">Obriši riješene starije od 12 mj.</SubmitButton>
      <FormMessage />
    </ActionForm>
  );
}
