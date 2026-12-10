"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  dbFailure,
  failure,
  formObject,
  slugify,
  success,
  zCheckbox,
  zodFailure,
  zOptionalInt,
  zOptionalText,
  zSlug,
  zText,
  zUuid,
  type ActionState,
} from "@/lib/admin/form";
import { readImage, removeMedia } from "@/lib/admin/media";
import { AuthError, EDITORS, requireActionRole } from "@/lib/auth";
import { tags } from "@/lib/data/client";

function refresh() {
  updateTag(tags.teams);
  updateTag(tags.players);
}

async function guarded(fn: () => Promise<ActionState>): Promise<ActionState> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof AuthError) return failure(e.message);
    throw e;
  }
}

/* ------------------------------------------------------------------ momčad */

const teamSchema = z.object({
  season_id: zUuid("Sezona"),
  category_id: zUuid("Kategorija"),
  name: zText("Naziv", 80),
  slug: z.preprocess((v) => (typeof v === "string" ? v.trim().toLowerCase() : v), z.string()),
  description: zOptionalText(1000),
  is_primary: zCheckbox,
  sort_order: zOptionalInt(0, 999),
});

export async function saveTeam(id: string | null, _prev: ActionState, formData: FormData) {
  return guarded(async () => {
    const { supabase } = await requireActionRole(EDITORS);
    const form = formObject(formData);
    const parsed = teamSchema.safeParse(form);
    if (!parsed.success) return zodFailure(parsed.error);
    const v = parsed.data;

    let currentCover: string | null = null;
    if (id) {
      const { data } = await supabase
        .from("teams")
        .select("cover_image_path")
        .eq("id", id)
        .single();
      currentCover = data?.cover_image_path ?? null;
    }
    const cover = readImage(form, "cover_image_path", "momcadi", currentCover);
    if (!cover.ok) return failure("Provjerite označena polja.", cover.fieldErrors);

    const slug = v.slug || slugify(v.name);
    const slugCheck = zSlug.safeParse(slug);
    if (!slugCheck.success) {
      return failure("Provjerite označena polja.", { slug: slugCheck.error.issues[0].message });
    }

    // Samo jedna "prva momčad" po sezoni (njezina utakmica ide u odbrojavanje).
    if (v.is_primary) {
      let q = supabase
        .from("teams")
        .update({ is_primary: false })
        .eq("season_id", v.season_id)
        .eq("is_primary", true);
      if (id) q = q.neq("id", id);
      const { error } = await q;
      if (error) return dbFailure(error);
    }

    const row = {
      season_id: v.season_id,
      category_id: v.category_id,
      name: v.name,
      slug,
      description: v.description ?? null,
      is_primary: v.is_primary,
      sort_order: v.sort_order ?? 0,
      cover_image_path: cover.path,
    };

    if (id) {
      const { error } = await supabase.from("teams").update(row).eq("id", id);
      if (error) return dbFailure(error);
      await removeMedia(supabase, [cover.replaced]);
      refresh();
      updateTag(tags.matches);
      return success("Momčad je spremljena.");
    }
    const { data, error } = await supabase.from("teams").insert(row).select("id").single();
    if (error) return dbFailure(error);
    refresh();
    redirect(`/admin/momcadi/${data.id}?spremljeno=1`);
  });
}

export async function deleteTeam(id: string, _prev: ActionState): Promise<ActionState> {
  const result = await guarded(async () => {
    const { supabase } = await requireActionRole(EDITORS);
    const { count } = await supabase
      .from("matches")
      .select("id", { count: "exact", head: true })
      .eq("team_id", id);
    if (count) {
      return failure(
        "Momčad ima upisane utakmice pa se ne briše (time bi se obrisali i rezultati). Najprije obrišite utakmice.",
      );
    }
    const { data: team } = await supabase
      .from("teams")
      .select("cover_image_path")
      .eq("id", id)
      .single();
    const { error } = await supabase.from("teams").delete().eq("id", id);
    if (error) return dbFailure(error);
    await removeMedia(supabase, [team?.cover_image_path]);
    refresh();
    return success("Obrisano.");
  });
  if (result.ok) redirect("/admin/momcadi?obrisano=1");
  return result;
}

/* ------------------------------------------------------------ popis igrača */

const rosterSchema = z.object({
  player_id: zUuid("Igrač"),
  jersey_number: zOptionalInt(0, 99),
  is_captain: zCheckbox,
});

export async function addToRoster(teamId: string, _prev: ActionState, formData: FormData) {
  return guarded(async () => {
    const { supabase } = await requireActionRole(EDITORS);
    const parsed = rosterSchema.safeParse(formObject(formData));
    if (!parsed.success) return zodFailure(parsed.error);
    const v = parsed.data;
    const { error } = await supabase.from("team_players").upsert({
      team_id: teamId,
      player_id: v.player_id,
      jersey_number: v.jersey_number ?? null,
      is_captain: v.is_captain,
    });
    if (error) return dbFailure(error);
    refresh();
    return success("Igrač je u momčadi.");
  });
}

export async function updateRosterEntry(
  teamId: string,
  playerId: string,
  _prev: ActionState,
  formData: FormData,
) {
  return guarded(async () => {
    const { supabase } = await requireActionRole(EDITORS);
    const parsed = rosterSchema.safeParse({ ...formObject(formData), player_id: playerId });
    if (!parsed.success) return zodFailure(parsed.error);
    const { error } = await supabase
      .from("team_players")
      .update({
        jersey_number: parsed.data.jersey_number ?? null,
        is_captain: parsed.data.is_captain,
      })
      .eq("team_id", teamId)
      .eq("player_id", playerId);
    if (error) return dbFailure(error);
    refresh();
    return success("Spremljeno.");
  });
}

export async function removeFromRoster(teamId: string, playerId: string, _prev: ActionState) {
  return guarded(async () => {
    const { supabase } = await requireActionRole(EDITORS);
    const { error } = await supabase
      .from("team_players")
      .delete()
      .eq("team_id", teamId)
      .eq("player_id", playerId);
    if (error) return dbFailure(error);
    refresh();
    return success("Igrač je uklonjen iz momčadi.");
  });
}

/* --------------------------------------------------------- stručni stožer */

const staffSchema = z.object({
  staff_id: zUuid("Član stožera"),
  role_title: zText("Uloga", 60),
  sort_order: zOptionalInt(0, 99),
});

export async function addStaff(teamId: string, _prev: ActionState, formData: FormData) {
  return guarded(async () => {
    const { supabase } = await requireActionRole(EDITORS);
    const parsed = staffSchema.safeParse(formObject(formData));
    if (!parsed.success) return zodFailure(parsed.error);
    const { error } = await supabase.from("team_staff").upsert({
      team_id: teamId,
      staff_id: parsed.data.staff_id,
      role_title: parsed.data.role_title,
      sort_order: parsed.data.sort_order ?? 0,
    });
    if (error) return dbFailure(error);
    refresh();
    return success("Član stožera je dodan.");
  });
}

export async function removeStaff(teamId: string, staffId: string, _prev: ActionState) {
  return guarded(async () => {
    const { supabase } = await requireActionRole(EDITORS);
    const { error } = await supabase
      .from("team_staff")
      .delete()
      .eq("team_id", teamId)
      .eq("staff_id", staffId);
    if (error) return dbFailure(error);
    refresh();
    return success("Uklonjeno.");
  });
}
