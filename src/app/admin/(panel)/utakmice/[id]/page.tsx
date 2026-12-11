import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader, Pill } from "@/components/admin/ui";
import {
  competitionOptions,
  opponentOptions,
  teamOptions,
  venueOptions,
} from "@/lib/admin/options";
import { isoToZagrebInput } from "@/lib/admin/zagreb-time";
import { EDITORS, requirePageRole } from "@/lib/auth";
import { MatchForm } from "../match-form";
import { SocialImage } from "./social-image";

export const metadata: Metadata = { title: "Uredi utakmicu" };

export default async function Page({ params, searchParams }: PageProps<"/admin/utakmice/[id]">) {
  const { supabase } = await requirePageRole(EDITORS);
  const { id } = await params;
  const saved = (await searchParams).spremljeno === "1";

  const { data: match } = await supabase.from("matches").select("*").eq("id", id).maybeSingle();
  if (!match) notFound();

  const [teams, opponents, venues, competitions] = await Promise.all([
    teamOptions(supabase),
    opponentOptions(supabase),
    venueOptions(supabase),
    competitionOptions(supabase),
  ]);

  return (
    <>
      <PageHeader
        title="Uredi utakmicu"
        back={{ href: "/admin/utakmice", label: "Utakmice" }}
        actions={match.is_demo && <Pill tone="yellow">DEMO zapis</Pill>}
      />
      {saved && (
        <p role="status" className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
          Utakmica je dodana.
        </p>
      )}
      <MatchForm
        values={{ ...match, starts_at: isoToZagrebInput(match.starts_at) }}
        teams={teams}
        opponents={opponents}
        venues={venues}
        competitions={competitions}
      />
      <SocialImage
        id={match.id}
        finished={match.status === "finished"}
        updatedAt={match.updated_at}
      />
    </>
  );
}
