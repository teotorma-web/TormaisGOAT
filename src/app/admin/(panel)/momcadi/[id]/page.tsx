import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader, Panel, Pill } from "@/components/admin/ui";
import { categoryOptions, seasonOptions } from "@/lib/admin/options";
import { EDITORS, requirePageRole } from "@/lib/auth";
import { RosterManager, StaffManager, TeamForm } from "../team-forms";

export const metadata: Metadata = { title: "Uredi momčad" };

export default async function Page({ params, searchParams }: PageProps<"/admin/momcadi/[id]">) {
  const { supabase } = await requirePageRole(EDITORS);
  const { id } = await params;
  const saved = (await searchParams).spremljeno === "1";

  const { data: team } = await supabase
    .from("teams")
    .select(
      "id, season_id, category_id, name, slug, description, is_primary, sort_order, is_demo, updated_at, cover_image_path",
    )
    .eq("id", id)
    .maybeSingle();
  if (!team) notFound();

  const [seasons, categories, roster, players, staff, staffMembers] = await Promise.all([
    seasonOptions(supabase),
    categoryOptions(supabase),
    supabase
      .from("team_players")
      .select(
        "player_id, jersey_number, is_captain, player:players(first_name, last_name, is_minor, public_profile)",
      )
      .eq("team_id", id),
    supabase.from("players").select("id, first_name, last_name").order("last_name"),
    supabase
      .from("team_staff")
      .select("staff_id, role_title, sort_order, staff:staff_members(full_name)")
      .eq("team_id", id)
      .order("sort_order"),
    supabase.from("staff_members").select("id, full_name").order("full_name"),
  ]);

  const rosterRows = (roster.data ?? [])
    .filter((r) => r.player)
    .map((r) => ({
      player_id: r.player_id,
      name: `${r.player!.first_name} ${r.player!.last_name}`,
      jersey_number: r.jersey_number,
      is_captain: r.is_captain,
      is_minor: r.player!.is_minor,
      public_profile: r.player!.public_profile,
    }))
    .sort((a, b) => (a.jersey_number ?? 999) - (b.jersey_number ?? 999));
  const inRoster = new Set(rosterRows.map((r) => r.player_id));
  const available = (players.data ?? [])
    .filter((p) => !inRoster.has(p.id))
    .map((p) => ({ value: p.id, label: `${p.last_name} ${p.first_name}` }));

  const staffRows = (staff.data ?? []).map((s) => ({
    staff_id: s.staff_id,
    name: s.staff?.full_name ?? "",
    role_title: s.role_title,
  }));
  const inStaff = new Set(staffRows.map((s) => s.staff_id));
  const staffAvailable = (staffMembers.data ?? [])
    .filter((s) => !inStaff.has(s.id))
    .map((s) => ({ value: s.id, label: s.full_name }));

  return (
    <>
      <PageHeader
        title={team.name}
        back={{ href: "/admin/momcadi", label: "Momčadi" }}
        actions={team.is_demo && <Pill tone="yellow">DEMO zapis</Pill>}
      />
      {saved && (
        <p role="status" className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
          Momčad je dodana. Sada dodajte igrače i stručni stožer.
        </p>
      )}
      <div className="flex flex-col gap-10">
        <TeamForm values={team} seasons={seasons} categories={categories} />

        <Panel aria-labelledby="igraci-momcadi">
          <h2
            id="igraci-momcadi"
            className="mb-4 font-display text-2xl font-bold text-green-900 uppercase"
          >
            Igrači u momčadi ({rosterRows.length})
          </h2>
          <RosterManager teamId={team.id} roster={rosterRows} available={available} />
        </Panel>

        <Panel aria-labelledby="stozer-momcadi">
          <h2
            id="stozer-momcadi"
            className="mb-4 font-display text-2xl font-bold text-green-900 uppercase"
          >
            Stručni stožer
          </h2>
          <StaffManager teamId={team.id} staff={staffRows} available={staffAvailable} />
        </Panel>
      </div>
    </>
  );
}
