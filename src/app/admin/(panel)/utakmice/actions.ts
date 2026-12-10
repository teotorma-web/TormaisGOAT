"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  dbFailure,
  failure,
  formObject,
  success,
  zCheckbox,
  zodFailure,
  zOptionalInt,
  zOptionalText,
  zOptionalUrl,
  zOptionalUuid,
  zUuid,
  type ActionState,
} from "@/lib/admin/form";
import { zagrebInputToIso } from "@/lib/admin/zagreb-time";
import { AuthError, EDITORS, requireActionRole } from "@/lib/auth";
import { tags } from "@/lib/data/client";

const statuses = ["scheduled", "live", "finished", "postponed", "cancelled"] as const;

const matchSchema = z
  .object({
    team_id: zUuid("Momčad"),
    opponent_id: zUuid("Protivnik"),
    venue_id: zOptionalUuid,
    competition_id: zOptionalUuid,
    starts_at: z.string().min(1, "Unesite datum i vrijeme."),
    is_home: zCheckbox,
    status: z.enum(statuses, { error: "Odaberite status." }),
    round: zOptionalText(60),
    our_score: zOptionalInt(0, 300),
    opponent_score: zOptionalInt(0, 300),
    ticket_url: zOptionalUrl,
    notes: zOptionalText(1000),
  })
  .superRefine((v, ctx) => {
    if (!zagrebInputToIso(v.starts_at)) {
      ctx.addIssue({ code: "custom", path: ["starts_at"], message: "Neispravan datum i vrijeme." });
    }
    if (v.status === "finished") {
      if (v.our_score === undefined)
        ctx.addIssue({ code: "custom", path: ["our_score"], message: "Upišite naše koševe." });
      if (v.opponent_score === undefined)
        ctx.addIssue({
          code: "custom",
          path: ["opponent_score"],
          message: "Upišite koševe protivnika.",
        });
      if (v.our_score !== undefined && v.our_score === v.opponent_score)
        ctx.addIssue({
          code: "custom",
          path: ["opponent_score"],
          message: "Košarkaška utakmica ne može završiti neriješeno.",
        });
    }
  });

function refresh() {
  updateTag(tags.matches);
}

export async function saveMatch(
  id: string | null,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const { supabase } = await requireActionRole(EDITORS);
    const parsed = matchSchema.safeParse(formObject(formData));
    if (!parsed.success) return zodFailure(parsed.error);
    const v = parsed.data;

    // Rezultat se sprema samo za odigrane utakmice (inače ostaje prazan).
    const finished = v.status === "finished";
    const row = {
      team_id: v.team_id,
      opponent_id: v.opponent_id,
      venue_id: v.venue_id ?? null,
      competition_id: v.competition_id ?? null,
      starts_at: zagrebInputToIso(v.starts_at)!,
      is_home: v.is_home,
      status: v.status,
      round: v.round ?? null,
      our_score: finished || v.status === "live" ? (v.our_score ?? null) : null,
      opponent_score: finished || v.status === "live" ? (v.opponent_score ?? null) : null,
      ticket_url: v.ticket_url ?? null,
      notes: v.notes ?? null,
    };

    if (id) {
      const { error } = await supabase.from("matches").update(row).eq("id", id);
      if (error) return dbFailure(error);
      refresh();
      return success("Utakmica je spremljena.");
    }

    const { data, error } = await supabase.from("matches").insert(row).select("id").single();
    if (error) return dbFailure(error);
    refresh();
    redirect(`/admin/utakmice/${data.id}?spremljeno=1`);
  } catch (e) {
    if (e instanceof AuthError) return failure(e.message);
    throw e;
  }
}

export async function deleteMatch(id: string, _prev: ActionState): Promise<ActionState> {
  try {
    const { supabase } = await requireActionRole(EDITORS);
    const { error } = await supabase.from("matches").delete().eq("id", id);
    if (error) return dbFailure(error);
    refresh();
  } catch (e) {
    if (e instanceof AuthError) return failure(e.message);
    throw e;
  }
  redirect("/admin/utakmice?obrisano=1");
}
