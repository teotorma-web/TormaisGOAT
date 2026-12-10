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
import { currentSeason } from "@/lib/admin/options";
import { EDITORS, requirePageRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Momčadi" };

export default async function Page({ searchParams }: PageProps<"/admin/momcadi">) {
  const { supabase } = await requirePageRole(EDITORS);
  const deleted = (await searchParams).obrisano === "1";
  const season = await currentSeason(supabase);

  const { data: teams } = season
    ? await supabase
        .from("teams")
        .select("id, name, is_primary, is_demo, category:categories(name), team_players(count)")
        .eq("season_id", season.id)
        .order("sort_order")
    : { data: [] };

  return (
    <>
      <PageHeader
        title="Momčadi"
        description={
          season
            ? `Sezona ${season.name}. Otvorite momčad za popis igrača i stručni stožer.`
            : "Najprije u Šifrarnicima dodajte sezonu i označite je kao tekuću."
        }
        actions={<NewButton href="/admin/momcadi/nova">Nova momčad</NewButton>}
      />
      {deleted && (
        <p role="status" className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
          Momčad je obrisana.
        </p>
      )}
      {teams?.length ? (
        <DataTable caption="Momčadi tekuće sezone">
          <thead>
            <tr>
              <th scope="col" className={th}>
                Naziv
              </th>
              <th scope="col" className={th}>
                Kategorija
              </th>
              <th scope="col" className={th}>
                Igrača
              </th>
              <th scope="col" className={th}>
                <span className="sr-only">Radnje</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {teams.map((t) => (
              <tr key={t.id}>
                <td className={td}>
                  <span className="font-semibold">{t.name}</span>{" "}
                  {t.is_primary && <Pill tone="green">Prva momčad</Pill>}{" "}
                  {t.is_demo && <Pill tone="yellow">DEMO</Pill>}
                </td>
                <td className={td}>{t.category?.name}</td>
                <td className={td}>{t.team_players[0]?.count ?? 0}</td>
                <td className={`${td} text-right`}>
                  <EditLink href={`/admin/momcadi/${t.id}`} label={t.name} />
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      ) : (
        <Empty>Nema momčadi u tekućoj sezoni.</Empty>
      )}
    </>
  );
}
