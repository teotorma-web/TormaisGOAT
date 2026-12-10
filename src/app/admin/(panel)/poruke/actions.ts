"use server";

import { refresh } from "next/cache";
import { dbFailure, failure, success, type ActionState } from "@/lib/admin/form";
import { AuthError, EDITORS, requireActionRole } from "@/lib/auth";

async function guarded(fn: () => Promise<ActionState>): Promise<ActionState> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof AuthError) return failure(e.message);
    throw e;
  }
}

export async function setHandled(id: string, handled: boolean, _prev: ActionState) {
  return guarded(async () => {
    const { supabase } = await requireActionRole(EDITORS);
    const { error } = await supabase.from("contact_messages").update({ handled }).eq("id", id);
    if (error) return dbFailure(error);
    refresh();
    return success(handled ? "Označeno kao riješeno." : "Vraćeno u neriješene.");
  });
}

export async function deleteMessage(id: string, _prev: ActionState) {
  return guarded(async () => {
    const { supabase } = await requireActionRole(EDITORS);
    const { error } = await supabase.from("contact_messages").delete().eq("id", id);
    if (error) return dbFailure(error);
    refresh();
    return success("Poruka je obrisana.");
  });
}

/** Čuvamo poruke samo koliko treba: riješene starije od 12 mjeseci se brišu. */
export async function purgeOldMessages(_prev: ActionState) {
  return guarded(async () => {
    const { supabase } = await requireActionRole(EDITORS);
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - 12);
    const { data, error } = await supabase
      .from("contact_messages")
      .delete()
      .eq("handled", true)
      .lt("created_at", cutoff.toISOString())
      .select("id");
    if (error) return dbFailure(error);
    refresh();
    return success(`Obrisano poruka: ${data.length}.`);
  });
}
