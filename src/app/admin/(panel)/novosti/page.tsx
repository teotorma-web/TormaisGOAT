import { requestTime } from "@/lib/admin/request-time";
import type { Metadata } from "next";
import Link from "next/link";
import {
  DataTable,
  EditLink,
  Empty,
  NewButton,
  PageHeader,
  Pill,
  td,
  th,
} from "@/components/admin/ui";
import { EDITORS, requirePageRole } from "@/lib/auth";
import { formatDateShort } from "@/lib/data/format";

export const metadata: Metadata = { title: "Novosti" };

const statusPill = {
  draft: <Pill>Nacrt</Pill>,
  published: <Pill tone="green">Objavljeno</Pill>,
  archived: <Pill>Arhivirano</Pill>,
};

export default async function Page({ searchParams }: PageProps<"/admin/novosti">) {
  const { supabase } = await requirePageRole(EDITORS);
  const deleted = (await searchParams).obrisano === "1";

  const { data: news } = await supabase
    .from("news_articles")
    .select("id, title, slug, status, published_at, updated_at, is_demo, team:teams(name)")
    .order("updated_at", { ascending: false })
    .limit(200);

  const now = await requestTime();

  return (
    <>
      <PageHeader
        title="Novosti"
        description="Vijesti, najave i izvještaji. Nacrti nisu vidljivi javnosti."
        actions={<NewButton href="/admin/novosti/nova">Nova vijest</NewButton>}
      />
      {deleted && (
        <p role="status" className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
          Vijest je obrisana.
        </p>
      )}
      {news?.length ? (
        <DataTable caption="Vijesti">
          <thead>
            <tr>
              <th scope="col" className={th}>
                Naslov
              </th>
              <th scope="col" className={th}>
                Status
              </th>
              <th scope="col" className={th}>
                Objava
              </th>
              <th scope="col" className={th}>
                Momčad
              </th>
              <th scope="col" className={th}>
                <span className="sr-only">Radnje</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {news.map((n) => {
              const scheduled =
                n.status === "published" && n.published_at && Date.parse(n.published_at) > now;
              return (
                <tr key={n.id}>
                  <td className={`${td} max-w-md`}>
                    <span className="font-semibold">{n.title}</span>{" "}
                    {n.is_demo && <Pill tone="yellow">DEMO</Pill>}
                  </td>
                  <td className={td}>
                    {scheduled ? <Pill tone="orange">Zakazano</Pill> : statusPill[n.status]}
                  </td>
                  <td className={td}>{n.published_at ? formatDateShort(n.published_at) : "—"}</td>
                  <td className={td}>{n.team?.name ?? "—"}</td>
                  <td className={`${td} text-right whitespace-nowrap`}>
                    {n.status === "published" && !scheduled && (
                      <Link
                        href={`/novosti/${n.slug}`}
                        target="_blank"
                        className="mr-4 text-neutral-600 underline-offset-4 hover:underline"
                      >
                        Pogledaj<span className="sr-only">: {n.title} (novi prozor)</span>
                      </Link>
                    )}
                    <EditLink href={`/admin/novosti/${n.id}`} label={n.title} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      ) : (
        <Empty>Još nema vijesti.</Empty>
      )}
    </>
  );
}
