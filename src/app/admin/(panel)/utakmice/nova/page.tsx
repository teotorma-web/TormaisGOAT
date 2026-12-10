import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import {
  competitionOptions,
  opponentOptions,
  teamOptions,
  venueOptions,
} from "@/lib/admin/options";
import { EDITORS, requirePageRole } from "@/lib/auth";
import { MatchForm } from "../match-form";

export const metadata: Metadata = { title: "Nova utakmica" };

export default async function Page() {
  const { supabase } = await requirePageRole(EDITORS);
  const [teams, opponents, venues, competitions] = await Promise.all([
    teamOptions(supabase),
    opponentOptions(supabase),
    venueOptions(supabase),
    competitionOptions(supabase),
  ]);

  return (
    <>
      <PageHeader title="Nova utakmica" back={{ href: "/admin/utakmice", label: "Utakmice" }} />
      <MatchForm
        values={{}}
        teams={teams}
        opponents={opponents}
        venues={venues}
        competitions={competitions}
      />
    </>
  );
}
