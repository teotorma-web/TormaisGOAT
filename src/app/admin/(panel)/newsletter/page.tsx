import { Download } from "lucide-react";
import type { Metadata } from "next";
import { DataTable, Empty, PageHeader, Pill, td, th } from "@/components/admin/ui";
import { emailConfigured } from "@/lib/email";
import { ADMINS, can, EDITORS, requirePageRole } from "@/lib/auth";
import { formatDateShort } from "@/lib/data/format";
import { DeleteSubscriber, PurgePending } from "./subscriber-actions";

export const metadata: Metadata = { title: "Newsletter" };

const statusLabel = {
  pending: { text: "Čeka potvrdu", tone: "orange" },
  confirmed: { text: "Potvrđen", tone: "green" },
  unsubscribed: { text: "Odjavljen", tone: "neutral" },
} as const;

export default async function Page() {
  const { user, supabase } = await requirePageRole(EDITORS);
  const isAdmin = can(user, ADMINS);
  const { data: subs } = await supabase
    .from("newsletter_subscribers")
    .select("id, email, status, created_at, confirmed_at, unsubscribed_at")
    .order("created_at", { ascending: false })
    .limit(1000);

  const count = (s: keyof typeof statusLabel) => subs?.filter((x) => x.status === s).length ?? 0;

  return (
    <>
      <PageHeader
        title="Newsletter"
        description="Prijave s dvostrukom potvrdom: adresa je na popisu tek kad vlasnik klikne poveznicu u e-poruci."
        actions={
          <>
            <a
              href="/admin/newsletter/izvoz"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-green-700 px-5 font-display text-sm font-bold tracking-wider text-white uppercase hover:bg-green-800"
            >
              <Download aria-hidden="true" className="size-4" />
              Izvoz potvrđenih (CSV)
            </a>
            {isAdmin && <PurgePending />}
          </>
        }
      />

      {!emailConfigured() && (
        <p
          role="note"
          className="mb-6 rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-800"
        >
          Slanje e-pošte još nije postavljeno (RESEND_API_KEY). Dok se ne postavi, potvrdne e-poruke
          se ne šalju pa se nitko ne može prijaviti.
        </p>
      )}

      <dl className="mb-6 grid gap-4 sm:grid-cols-3">
        {(Object.keys(statusLabel) as (keyof typeof statusLabel)[]).map((s) => (
          <div key={s} className="rounded-2xl border border-neutral-200 bg-white p-5">
            <dt className="text-sm text-neutral-600">{statusLabel[s].text}</dt>
            <dd className="font-display text-4xl font-extrabold text-green-950">{count(s)}</dd>
          </div>
        ))}
      </dl>

      {subs?.length ? (
        <DataTable caption="Pretplatnici newslettera">
          <thead>
            <tr>
              <th className={th}>E-mail</th>
              <th className={th}>Stanje</th>
              <th className={th}>Prijava</th>
              <th className={th}>Potvrda / odjava</th>
              {isAdmin && (
                <th className={th}>
                  <span className="sr-only">Radnje</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {subs.map((s) => (
              <tr key={s.id}>
                <td className={td}>{s.email}</td>
                <td className={td}>
                  <Pill tone={statusLabel[s.status].tone}>{statusLabel[s.status].text}</Pill>
                </td>
                <td className={td}>{formatDateShort(s.created_at)}</td>
                <td className={td}>
                  {s.unsubscribed_at
                    ? formatDateShort(s.unsubscribed_at)
                    : s.confirmed_at
                      ? formatDateShort(s.confirmed_at)
                      : "—"}
                </td>
                {isAdmin && (
                  <td className={td}>
                    <DeleteSubscriber id={s.id} email={s.email} />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </DataTable>
      ) : (
        <Empty>Još nema prijava.</Empty>
      )}
    </>
  );
}
