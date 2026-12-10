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
  type ActionState,
} from "@/lib/admin/form";
import { AuthError, EDITORS, requireActionRole } from "@/lib/auth";
import { tags } from "@/lib/data/client";

const playerSchema = z.object({
  first_name: zText("Ime", 60),
  last_name: zText("Prezime", 80),
  slug: z.preprocess((v) => (typeof v === "string" ? v.trim().toLowerCase() : v), z.string()),
  position: zOptionalText(40),
  height_cm: zOptionalInt(100, 250),
  birth_date: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.iso.date("Neispravan datum.").optional(),
  ),
  is_minor: zCheckbox,
  public_profile: zCheckbox,
  bio: zOptionalText(3000),
});

/** Je li osoba danas mlađa od 18 godina (prema zagrebačkom datumu). */
function isUnder18(birthDate: string) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Zagreb" }).format(new Date());
  const [y, m, d] = birthDate.split("-").map(Number);
  const adultFrom = `${y + 18}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return today < adultFrom;
}

export async function savePlayer(
  id: string | null,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const { supabase } = await requireActionRole(EDITORS);
    const parsed = playerSchema.safeParse(formObject(formData));
    if (!parsed.success) return zodFailure(parsed.error);
    const v = parsed.data;

    const slug = v.slug || slugify(`${v.first_name} ${v.last_name}`);
    const slugCheck = zSlug.safeParse(slug);
    if (!slugCheck.success) {
      return failure("Provjerite označena polja.", { slug: slugCheck.error.issues[0].message });
    }

    // Zaštita maloljetnika: datum rođenja ima prednost pred kvačicom.
    let isMinor = v.is_minor;
    let note = "";
    if (v.birth_date && isUnder18(v.birth_date) && !isMinor) {
      isMinor = true;
      note = " Igrač je prema datumu rođenja maloljetan pa je označen kao maloljetnik.";
    }

    const row = {
      first_name: v.first_name,
      last_name: v.last_name,
      slug,
      position: v.position ?? null,
      height_cm: v.height_cm ?? null,
      birth_date: v.birth_date ?? null,
      is_minor: isMinor,
      public_profile: v.public_profile,
      bio: v.bio ?? null,
    };

    if (id) {
      const { error } = await supabase.from("players").update(row).eq("id", id);
      if (error) return dbFailure(error);
      updateTag(tags.players);
      return success(`Igrač je spremljen.${note}`);
    }
    const { data, error } = await supabase.from("players").insert(row).select("id").single();
    if (error) return dbFailure(error);
    updateTag(tags.players);
    redirect(`/admin/igraci/${data.id}?spremljeno=1`);
  } catch (e) {
    if (e instanceof AuthError) return failure(e.message);
    throw e;
  }
}

export async function deletePlayer(id: string, _prev: ActionState): Promise<ActionState> {
  try {
    const { supabase } = await requireActionRole(EDITORS);
    const { error } = await supabase.from("players").delete().eq("id", id);
    if (error) return dbFailure(error);
    updateTag(tags.players);
  } catch (e) {
    if (e instanceof AuthError) return failure(e.message);
    throw e;
  }
  redirect("/admin/igraci?obrisano=1");
}
