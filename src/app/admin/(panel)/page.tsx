import { requestTime } from "@/lib/admin/request-time";
import { CalendarClock, FileText, Inbox, ShieldCheck, TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { PageHeader, Panel, Pill } from "@/components/admin/ui";
import { can, EDITORS, requirePageRole, roleLabels } from "@/lib/auth";
import { formatDateShort, formatTime } from "@/lib/data/format";

export const metadata: Metadata = { title: "Nadzorna ploča" };

function Stat({
  label,
  value,
  href,
  icon,
}: {
  label: string;
  value: number;
  href: string;
  icon: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-5 transition-shadow hover:shadow-md"
    >
      <span className="grid size-12 place-items-center rounded-full bg-green-50 text-green-700">
        {icon}
      </span>
      <span>
        <span className="block font-display text-4xl leading-none font-extrabold text-green-950">
          {value}
        </span>
        <span className="text-sm text-neutral-600">{label}</span>
      </span>
    </Link>
  );
}

export default async function Page({ searchParams }: PageProps<"/admin">) {
  const { user, supabase } = await requirePageRole();
  const forbidden = (await searchParams).zabranjeno === "1";

  if (!can(user, EDITORS)) {
    return (
      <>
        <PageHeader title={`Pozdrav${user.fullName ? `, ${user.fullName}` : ""}`} />
        {forbidden && <Forbidden />}
        <Panel>
          {user.role ? (
            <p>
              Prijavljeni ste kao <strong>{roleLabels[user.role]}</strong>. Fotografije dodajete u{" "}
              <Link href="/admin/galerije" className="font-semibold text-green-700 underline">
                Galerijama
              </Link>
              . Fotografije s maloljetnicima ostaju skrivene dok urednik ne potvrdi privolu.
            </p>
          ) : (
            <p>
              Vaš račun još nema dodijeljenu ulogu. Javite se administratoru kluba da vam dodijeli
              pristup.
            </p>
          )}
        </Panel>
      </>
    );
  }

  const now = await requestTime();
  const nowIso = new Date(now).toISOString();
  const twoHoursAgo = new Date(now - 2 * 3600_000).toISOString();

  const [awaiting, upcoming, drafts, consent, inbox] = await Promise.all([
    supabase
      .from("matches")
      .select("id, starts_at, is_home, team:teams(name), opponent:opponents(name)")
      .in("status", ["scheduled", "live"])
      .lt("starts_at", twoHoursAgo)
      .order("starts_at"),
    supabase
      .from("matches")
      .select("id", { count: "exact", head: true })
      .eq("status", "scheduled")
      .gte("starts_at", nowIso),
    supabase
      .from("news_articles")
      .select("id", { count: "exact", head: true })
      .eq("status", "draft"),
    supabase
      .from("photos")
      .select("id", { count: "exact", head: true })
      .eq("contains_minors", true)
      .eq("consent_confirmed", false),
    supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("handled", false),
  ]);

  return (
    <>
      <PageHeader
        title={`Pozdrav${user.fullName ? `, ${user.fullName}` : ""}`}
        description="Pregled onoga što čeka unos ili objavu."
      />
      {forbidden && <Forbidden />}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat
          label="Čeka upis rezultata"
          value={awaiting.data?.length ?? 0}
          href="/admin/utakmice"
          icon={<TriangleAlert aria-hidden="true" className="size-5" />}
        />
        <Stat
          label="Najavljenih utakmica"
          value={upcoming.count ?? 0}
          href="/admin/utakmice"
          icon={<CalendarClock aria-hidden="true" className="size-5" />}
        />
        <Stat
          label="Nacrta vijesti"
          value={drafts.count ?? 0}
          href="/admin/novosti"
          icon={<FileText aria-hidden="true" className="size-5" />}
        />
        <Stat
          label="Fotografija čeka privolu"
          value={consent.count ?? 0}
          href="/admin/galerije"
          icon={<ShieldCheck aria-hidden="true" className="size-5" />}
        />
        <Stat
          label="Neriješenih poruka"
          value={inbox.count ?? 0}
          href="/admin/poruke"
          icon={<Inbox aria-hidden="true" className="size-5" />}
        />
      </div>

      <Panel className="mt-6" aria-labelledby="ceka-rezultat">
        <h2 id="ceka-rezultat" className="font-display text-2xl font-bold text-green-900 uppercase">
          Utakmice bez rezultata
        </h2>
        {awaiting.data?.length ? (
          <ul className="mt-4 divide-y divide-neutral-100">
            {awaiting.data.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span>
                  <span className="font-semibold">
                    {m.team?.name} – {m.opponent?.name}
                  </span>{" "}
                  <span className="text-sm text-neutral-600">
                    {formatDateShort(m.starts_at)} {formatTime(m.starts_at)} ·{" "}
                    {m.is_home ? "doma" : "gost"}
                  </span>
                </span>
                <Link
                  href={`/admin/utakmice/${m.id}`}
                  className="font-semibold text-green-700 underline-offset-4 hover:underline"
                >
                  Upiši rezultat
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-neutral-600">Svi rezultati su upisani. 👍</p>
        )}
      </Panel>

      <Panel className="mt-6">
        <h2 className="font-display text-2xl font-bold text-green-900 uppercase">
          Pravila sadržaja
        </h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-neutral-700">
          <li>
            Ne objavljujemo izmišljene podatke – samo provjerene rezultate, igrače i sponzore.
          </li>
          <li>
            Primjerni sadržaj označen je s <Pill tone="yellow">DEMO</Pill> i uklanja se prije
            lansiranja stranice.
          </li>
          <li>
            Maloljetni igrači: javno se prikazuju samo ime i inicijal prezimena; fotografije samo uz
            pisanu privolu roditelja ili skrbnika.
          </li>
        </ul>
      </Panel>
    </>
  );
}

function Forbidden() {
  return (
    <p
      role="alert"
      className="mb-6 rounded-xl bg-orange-100 px-4 py-3 text-sm font-medium text-orange-700"
    >
      Nemate ovlasti za stranicu koju ste pokušali otvoriti.
    </p>
  );
}
