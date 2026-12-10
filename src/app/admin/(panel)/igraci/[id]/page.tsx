import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader, Panel, Pill } from "@/components/admin/ui";
import { signedUrls } from "@/lib/admin/media";
import { EDITORS, requirePageRole } from "@/lib/auth";
import { ConsentForm } from "../consent-form";
import { PlayerForm } from "../player-form";

export const metadata: Metadata = { title: "Uredi igrača" };

export default async function Page({ params, searchParams }: PageProps<"/admin/igraci/[id]">) {
  const { supabase } = await requirePageRole(EDITORS);
  const { id } = await params;
  const saved = (await searchParams).spremljeno === "1";

  const { data: player } = await supabase
    .from("players")
    .select(
      "id, first_name, last_name, slug, position, height_cm, birth_date, is_minor, public_profile, bio, is_demo, updated_at, photo_path, photo_consent, consent_given_by, consent_date, consent_scope, consent_document_path",
    )
    .eq("id", id)
    .maybeSingle();
  if (!player) notFound();
  const doc = player.consent_document_path;
  const docUrl = doc ? ((await signedUrls(supabase, [doc])).get(doc) ?? null) : null;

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
      <div className="flex flex-col gap-10">
        <PlayerForm values={player} />
        <Panel aria-labelledby="privola">
          <h2
            id="privola"
            className="mb-1 font-display text-2xl font-bold text-green-900 uppercase"
          >
            Privola i fotografija
          </h2>
          <p className="mb-5 text-sm text-neutral-600">
            {player.is_minor
              ? "Maloljetni igrač: fotografija se smije objaviti samo uz pisanu privolu roditelja ili skrbnika. Povlačenjem privole fotografija se odmah briše."
              : "Punoljetni igrač: zabilježite njegovu privolu za objavu fotografije."}
          </p>
          <ConsentForm values={{ ...player, document_url: docUrl }} />
        </Panel>
      </div>
    </>
  );
}
