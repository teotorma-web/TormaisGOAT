import type { Metadata } from "next";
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
import { requirePageRole, STAFF } from "@/lib/auth";
import { formatPlainDate } from "@/lib/data/format";

export const metadata: Metadata = { title: "Galerije" };

const statusPill = {
  draft: <Pill>Nacrt</Pill>,
  published: <Pill tone="green">Objavljeno</Pill>,
  archived: <Pill>Arhivirano</Pill>,
};

export default async function Page({ searchParams }: PageProps<"/admin/galerije">) {
  const { supabase } = await requirePageRole(STAFF);
  const deleted = (await searchParams).obrisano === "1";

  const { data: galleries } = await supabase
    .from("galleries")
    .select(
      "id, title, status, event_date, is_demo, photos:photos!photos_gallery_id_fkey(contains_minors, consent_confirmed)",
    )
    .order("event_date", { ascending: false, nullsFirst: true })
    .order("created_at", { ascending: false });

  return (
    <>
      <PageHeader
        title="Galerije"
        description="Fotografije s utakmica i događanja. Fotografije s maloljetnicima objavljuju se tek uz potvrđenu privolu."
        actions={<NewButton href="/admin/galerije/nova">Nova galerija</NewButton>}
      />
      {deleted && (
        <p role="status" className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
          Galerija je obrisana.
        </p>
      )}
      {galleries?.length ? (
        <DataTable caption="Galerije">
          <thead>
            <tr>
              <th scope="col" className={th}>
                Naslov
              </th>
              <th scope="col" className={th}>
                Datum
              </th>
              <th scope="col" className={th}>
                Status
              </th>
              <th scope="col" className={th}>
                Fotografija
              </th>
              <th scope="col" className={th}>
                <span className="sr-only">Radnje</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {galleries.map((g) => {
              const waiting = g.photos.filter(
                (p) => p.contains_minors && !p.consent_confirmed,
              ).length;
              return (
                <tr key={g.id}>
                  <td className={td}>
                    <span className="font-semibold">{g.title}</span>{" "}
                    {g.is_demo && <Pill tone="yellow">DEMO</Pill>}
                  </td>
                  <td className={td}>{g.event_date ? formatPlainDate(g.event_date) : "—"}</td>
                  <td className={td}>{statusPill[g.status]}</td>
                  <td className={td}>
                    {g.photos.length}
                    {waiting > 0 && (
                      <>
                        {" "}
                        <Pill tone="orange">{waiting} čeka privolu</Pill>
                      </>
                    )}
                  </td>
                  <td className={`${td} text-right`}>
                    <EditLink href={`/admin/galerije/${g.id}`} label={g.title} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      ) : (
        <Empty>Još nema galerija.</Empty>
      )}
    </>
  );
}
