import type { Metadata } from "next";
import { PageHeader, Panel } from "@/components/admin/ui";
import { ADMINS, requirePageRole } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/admin";
import { UserRow } from "./user-row";

export const metadata: Metadata = { title: "Korisnici" };

/** E-mail adrese su u auth shemi, dostupne samo service klijentu (samo na serveru). */
async function emailsById() {
  try {
    const { data } = await createServiceClient().auth.admin.listUsers({ perPage: 200 });
    return new Map(data.users.map((u) => [u.id, u.email ?? ""]));
  } catch {
    return new Map<string, string>();
  }
}

export default async function Page() {
  const { user, supabase } = await requirePageRole(ADMINS);
  const [{ data: profiles }, emails] = await Promise.all([
    supabase.from("profiles").select("id, full_name, role, created_at").order("created_at"),
    emailsById(),
  ]);

  return (
    <>
      <PageHeader
        title="Korisnici"
        description="Tko smije uređivati stranicu. Dajte svakome najmanju ulogu koja mu je potrebna."
      />
      <ul className="mb-8 flex flex-col gap-3">
        {(profiles ?? []).map((p) => (
          <UserRow
            key={p.id}
            id={p.id}
            email={emails.get(p.id) ?? ""}
            fullName={p.full_name}
            role={p.role}
            isSelf={p.id === user.id}
          />
        ))}
      </ul>
      <Panel aria-labelledby="novi-korisnik">
        <h2
          id="novi-korisnik"
          className="mb-2 font-display text-2xl font-bold text-green-900 uppercase"
        >
          Novi korisnik
        </h2>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-neutral-700">
          <li>Supabase → Authentication → Users → „Add user” (uključite „Auto Confirm User”).</li>
          <li>Osoba se pojavi na ovom popisu bez pristupa.</li>
          <li>Ovdje joj dodijelite ulogu. Lozinku mijenja sama u „Moj račun”.</li>
        </ol>
      </Panel>
    </>
  );
}
