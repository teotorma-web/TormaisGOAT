"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import {
  dbFailure,
  failure,
  formObject,
  success,
  zCheckbox,
  zInt,
  zodFailure,
  zText,
  type ActionState,
} from "@/lib/admin/form";
import { AuthError, EDITORS, requireActionRole } from "@/lib/auth";
import { tags } from "@/lib/data/client";

const entrySchema = z
  .object({
    position: zInt(1, 99),
    team_name: zText("Momčad", 120),
    played: zInt(0, 200),
    wins: zInt(0, 200),
    losses: zInt(0, 200),
    points_for: zInt(0, 99999),
    points_against: zInt(0, 99999),
    league_points: zInt(0, 999),
    is_our_team: zCheckbox,
  })
  .refine((v) => v.wins + v.losses <= v.played, {
    path: ["played"],
    message: "Pobjede + porazi ne mogu biti veći od broja utakmica.",
  });

export async function saveStanding(
  competitionId: string,
  id: string | null,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const { supabase } = await requireActionRole(EDITORS);
    const parsed = entrySchema.safeParse(formObject(formData));
    if (!parsed.success) return zodFailure(parsed.error);
    const row = { ...parsed.data, competition_id: competitionId };

    const { error } = id
      ? await supabase.from("standings_entries").update(row).eq("id", id)
      : await supabase.from("standings_entries").insert(row);
    if (error) return dbFailure(error);
    updateTag(tags.standings);
    return success(id ? "Spremljeno." : `Dodano: ${row.team_name}.`);
  } catch (e) {
    if (e instanceof AuthError) return failure(e.message);
    throw e;
  }
}

export async function deleteStanding(id: string, _prev: ActionState): Promise<ActionState> {
  try {
    const { supabase } = await requireActionRole(EDITORS);
    const { error } = await supabase.from("standings_entries").delete().eq("id", id);
    if (error) return dbFailure(error);
    updateTag(tags.standings);
    return success("Obrisano.");
  } catch (e) {
    if (e instanceof AuthError) return failure(e.message);
    throw e;
  }
}
