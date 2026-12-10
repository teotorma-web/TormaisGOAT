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
import { EDITORS, requirePageRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Igrači" };

export default async function Page({ searchParams }: PageProps<"/admin/igraci">) {
  const { supabase } = await requirePageRole(EDITORS);
  const deleted = (await searchParams).obrisano === "1";

  const { data: players } = await supabase
    .from("players")
    .select(
      "id, first_name, last_name, position, is_minor, public_profile, is_demo, team_players(team:teams(name))",
    )
    .order("last_name")
    .order("first_name");

  return (
    <>
      <PageHeader
        title="Igrači"
        description="Svi igrači kluba. U momčad ih dodajete na stranici pojedine momčadi."
        actions={<NewButton href="/admin/igraci/novi">Novi igrač</NewButton>}
      />
      {deleted && (
        <p role="status" className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
          Igrač je obrisan.
        </p>
      )}
      {players?.length ? (
        <DataTable caption="Igrači">
          <thead>
            <tr>
              <th scope="col" className={th}>
                Ime i prezime
              </th>
              <th scope="col" className={th}>
                Momčadi
              </th>
              <th scope="col" className={th}>
                Pozicija
              </th>
              <th scope="col" className={th}>
                Oznake
              </th>
              <th scope="col" className={th}>
                <span className="sr-only">Radnje</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {players.map((p) => {
              const name = `${p.first_name} ${p.last_name}`;
              return (
                <tr key={p.id}>
                  <td className={`${td} font-semibold`}>{name}</td>
                  <td className={td}>
                    {p.team_players
                      .map((tp) => tp.team?.name)
                      .filter(Boolean)
                      .join(", ") || "—"}
                  </td>
                  <td className={td}>{p.position ?? "—"}</td>
                  <td className={td}>
                    <span className="flex flex-wrap gap-1">
                      {p.is_minor && <Pill tone="orange">Maloljetan</Pill>}
                      {p.public_profile ? <Pill tone="green">Javno</Pill> : <Pill>Skriveno</Pill>}
                      {p.is_demo && <Pill tone="yellow">DEMO</Pill>}
                    </span>
                  </td>
                  <td className={`${td} text-right`}>
                    <EditLink href={`/admin/igraci/${p.id}`} label={name} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      ) : (
        <Empty>Još nema igrača.</Empty>
      )}
    </>
  );
}
