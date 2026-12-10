import { requestTime } from "@/lib/admin/request-time";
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
import { formatDateShort, formatTime } from "@/lib/data/format";

export const metadata: Metadata = { title: "Utakmice" };

const statusLabel = {
  scheduled: "Najavljena",
  live: "U tijeku",
  finished: "Odigrana",
  postponed: "Odgođena",
  cancelled: "Otkazana",
} as const;

export default async function Page({ searchParams }: PageProps<"/admin/utakmice">) {
  const { supabase } = await requirePageRole(EDITORS);
  const deleted = (await searchParams).obrisano === "1";
  const season = await currentSeason(supabase);

  const { data: matches } = season
    ? await supabase
        .from("matches")
        .select(
          "id, starts_at, status, is_home, our_score, opponent_score, round, is_demo, team:teams!inner(name, season_id), opponent:opponents(name)",
        )
        .eq("team.season_id", season.id)
        .order("starts_at", { ascending: false })
    : { data: [] };

  const twoHoursAgo = (await requestTime()) - 2 * 3600_000;

  return (
    <>
      <PageHeader
        title="Utakmice i rezultati"
        description={
          season
            ? `Sezona ${season.name}. Nakon utakmice otvorite je i upišite rezultat.`
            : "Najprije u Šifrarnicima označite tekuću sezonu."
        }
        actions={season && <NewButton href="/admin/utakmice/nova">Nova utakmica</NewButton>}
      />
      {deleted && (
        <p role="status" className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
          Utakmica je obrisana.
        </p>
      )}
      {matches?.length ? (
        <DataTable caption="Utakmice tekuće sezone">
          <thead>
            <tr>
              <th scope="col" className={th}>
                Datum
              </th>
              <th scope="col" className={th}>
                Momčad
              </th>
              <th scope="col" className={th}>
                Protivnik
              </th>
              <th scope="col" className={th}>
                Status
              </th>
              <th scope="col" className={th}>
                Rezultat
              </th>
              <th scope="col" className={th}>
                <span className="sr-only">Radnje</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {matches.map((m) => {
              const needsResult =
                (m.status === "scheduled" || m.status === "live") &&
                Date.parse(m.starts_at) < twoHoursAgo;
              const label = `${m.team.name} – ${m.opponent?.name ?? ""}, ${formatDateShort(m.starts_at)}`;
              return (
                <tr key={m.id}>
                  <td className={td}>
                    {formatDateShort(m.starts_at)}{" "}
                    <span className="text-neutral-500">{formatTime(m.starts_at)}</span>
                  </td>
                  <td className={td}>{m.team.name}</td>
                  <td className={td}>
                    {m.opponent?.name}{" "}
                    <span className="text-neutral-500">({m.is_home ? "doma" : "gost"})</span>{" "}
                    {m.is_demo && <Pill tone="yellow">DEMO</Pill>}
                  </td>
                  <td className={td}>
                    {needsResult ? (
                      <Pill tone="orange">Upiši rezultat</Pill>
                    ) : (
                      <Pill tone={m.status === "finished" ? "green" : "neutral"}>
                        {statusLabel[m.status]}
                      </Pill>
                    )}
                  </td>
                  <td className={`${td} font-semibold tabular-nums`}>
                    {m.status === "finished" ? `${m.our_score} : ${m.opponent_score}` : "—"}
                  </td>
                  <td className={`${td} text-right`}>
                    <EditLink href={`/admin/utakmice/${m.id}`} label={label} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>
      ) : (
        <Empty>Još nema utakmica u tekućoj sezoni.</Empty>
      )}
    </>
  );
}
