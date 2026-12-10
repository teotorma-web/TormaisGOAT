import type { Metadata } from "next";
import { PageHeader, Panel } from "@/components/admin/ui";
import { requirePageRole, roleLabels } from "@/lib/auth";
import { PasswordForm } from "./password-form";

export const metadata: Metadata = { title: "Moj račun" };

export default async function Page() {
  const { user } = await requirePageRole();
  return (
    <>
      <PageHeader title="Moj račun" />
      <div className="flex flex-col gap-6">
        <Panel aria-labelledby="podaci">
          <h2 id="podaci" className="mb-3 font-display text-2xl font-bold text-green-900 uppercase">
            Podaci
          </h2>
          <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[10rem_1fr]">
            <dt className="text-neutral-600">E-mail</dt>
            <dd>{user.email}</dd>
            <dt className="text-neutral-600">Ime</dt>
            <dd>{user.fullName ?? "—"}</dd>
            <dt className="text-neutral-600">Uloga</dt>
            <dd>{user.role ? roleLabels[user.role] : "—"}</dd>
          </dl>
        </Panel>
        <Panel aria-labelledby="lozinka">
          <h2
            id="lozinka"
            className="mb-3 font-display text-2xl font-bold text-green-900 uppercase"
          >
            Promjena lozinke
          </h2>
          <PasswordForm />
        </Panel>
      </div>
    </>
  );
}
