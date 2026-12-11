import { Mail } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageHeader, Pill } from "@/components/admin/ui";
import { EDITORS, requirePageRole } from "@/lib/auth";
import { formatDateShort, formatTime } from "@/lib/data/format";
import { MessageActions, PurgeOld } from "./message-actions";

export const metadata: Metadata = { title: "Poruke" };

export default async function Page({ searchParams }: PageProps<"/admin/poruke">) {
  const { supabase } = await requirePageRole(EDITORS);
  const prikaz = (await searchParams).prikaz;
  const all = prikaz === "sve";
  const upisi = prikaz === "upisi";

  let query = supabase
    .from("contact_messages")
    .select("id, kind, name, email, phone, age_group, subject, message, handled, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (upisi) query = query.eq("kind", "upis");
  else if (!all) query = query.eq("handled", false);
  const { data: messages } = await query;

  const tab = (active: boolean) =>
    `rounded-full px-4 py-2 text-sm font-semibold ${active ? "bg-green-900 text-white" : "bg-white text-green-900 border border-neutral-200 hover:border-green-900"}`;

  return (
    <>
      <PageHeader
        title="Poruke"
        description="Upiti s obrazaca Kontakt i Upiši dijete. Odgovarate s vlastite e-pošte; poruke čuvajte samo dok su potrebne."
        actions={<PurgeOld />}
      />
      <nav aria-label="Prikaz poruka" className="mb-6 flex gap-2">
        <Link
          href="/admin/poruke"
          className={tab(!all && !upisi)}
          aria-current={!all && !upisi ? "page" : undefined}
        >
          Neriješene
        </Link>
        <Link
          href="/admin/poruke?prikaz=upisi"
          className={tab(upisi)}
          aria-current={upisi ? "page" : undefined}
        >
          Upisi
        </Link>
        <Link
          href="/admin/poruke?prikaz=sve"
          className={tab(all)}
          aria-current={all ? "page" : undefined}
        >
          Sve
        </Link>
      </nav>

      {messages?.length ? (
        <ul className="flex flex-col gap-4">
          {messages.map((m) => (
            <li key={m.id} className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-green-950">{m.subject || "(bez teme)"}</h2>
                  <p className="text-sm text-neutral-600">
                    {m.name} ·{" "}
                    <a
                      className="text-green-700 underline-offset-4 hover:underline"
                      href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || "Vaš upit KK Koprivnica"}`)}`}
                    >
                      {m.email}
                    </a>{" "}
                    · {formatDateShort(m.created_at)} {formatTime(m.created_at)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {m.kind === "upis" && <Pill tone="yellow">Upis</Pill>}
                  <Pill tone={m.handled ? "green" : "orange"}>
                    {m.handled ? "Riješeno" : "Čeka odgovor"}
                  </Pill>
                </div>
              </div>
              {(m.phone || m.age_group) && (
                <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                  {m.age_group && (
                    <div className="flex gap-1">
                      <dt className="text-neutral-600">Dob djeteta:</dt>
                      <dd className="font-semibold text-green-950">{m.age_group}</dd>
                    </div>
                  )}
                  {m.phone && (
                    <div className="flex gap-1">
                      <dt className="text-neutral-600">Telefon:</dt>
                      <dd>
                        <a
                          href={`tel:${m.phone.replace(/[^\d+]/g, "")}`}
                          className="font-semibold text-green-700 underline-offset-4 hover:underline"
                        >
                          {m.phone}
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>
              )}
              {m.message !== "—" && (
                <p className="mt-4 whitespace-pre-wrap text-neutral-800">{m.message}</p>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-neutral-100 pt-4">
                <a
                  href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || "Vaš upit KK Koprivnica"}`)}`}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-green-700 px-5 font-display text-sm font-bold tracking-wider text-white uppercase hover:bg-green-800"
                >
                  <Mail aria-hidden="true" className="size-4" />
                  Odgovori
                </a>
                <MessageActions id={m.id} handled={m.handled} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>
          {upisi
            ? "Još nema upita za upis."
            : all
              ? "Još nema poruka."
              : "Nema neriješenih poruka. 👍"}
        </Empty>
      )}
    </>
  );
}
