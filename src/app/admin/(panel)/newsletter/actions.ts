"use server";

import { refresh } from "next/cache";
import { dbFailure, failure, success, type ActionState } from "@/lib/admin/form";
import { ADMINS, AuthError, requireActionRole } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/admin";

/*
 * Baza adminu ne dopušta mijenjanje pretplatnika (samo čitanje), pa brisanje
 * ide service ključem – ali tek nakon provjere da je korisnik administrator.
 */

async function guarded(fn: () => Promise<ActionState>): Promise<ActionState> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof AuthError) return failure(e.message);
    throw e;
  }
}

/** Zahtjev za brisanje podataka (GDPR): adresa se potpuno uklanja. */
export async function deleteSubscriber(id: string, _prev: ActionState) {
  return guarded(async () => {
    await requireActionRole(ADMINS);
    const { error } = await createServiceClient()
      .from("newsletter_subscribers")
      .delete()
      .eq("id", id);
    if (error) return dbFailure(error);
    refresh();
    return success("Adresa je obrisana.");
  });
}

/** Nepotvrđene prijave starije od 7 dana nemaju svrhu – brišemo ih. */
export async function purgeStalePending(_prev: ActionState) {
  return guarded(async () => {
    await requireActionRole(ADMINS);
    const cutoff = new Date(Date.now() - 7 * 24 * 3600_000).toISOString();
    const { data, error } = await createServiceClient()
      .from("newsletter_subscribers")
      .delete()
      .eq("status", "pending")
      .lt("updated_at", cutoff)
      .select("id");
    if (error) return dbFailure(error);
    refresh();
    return success(`Obrisano nepotvrđenih prijava: ${data.length}.`);
  });
}
