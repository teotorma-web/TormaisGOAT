import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader, Pill } from "@/components/admin/ui";
import { EDITORS, requirePageRole } from "@/lib/auth";
import { PlayerForm } from "../player-form";

export const metadata: Metadata = { title: "Uredi igrača" };

export default async function Page({ params, searchParams }: PageProps<"/admin/igraci/[id]">) {
  const { supabase } = await requirePageRole(EDITORS);
  const { id } = await params;
  const saved = (await searchParams).spremljeno === "1";

  const { data: player } = await supabase
    .from("players")
    .select(
      "id, first_name, last_name, slug, position, height_cm, birth_date, is_minor, public_profile, bio, is_demo, updated_at",
    )
    .eq("id", id)
    .maybeSingle();
  if (!player) notFound();

  return (
    <>
      <PageHeader
        title={`${player.first_name} ${player.last_name}`}
        back={{ href: "/admin/igraci", label: "Igrači" }}
        actions={player.is_demo && <Pill tone="yellow">DEMO zapis</Pill>}
      />
      {saved && (
        <p role="status" className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
          Igrač je dodan. Sada ga možete dodati u momčad na stranici momčadi.
        </p>
      )}
      <PlayerForm values={player} />
    </>
  );
}
