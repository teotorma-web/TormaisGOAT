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
import { readImage, removeMedia } from "@/lib/admin/media";
import { isConsentDocPath } from "@/lib/admin/media-paths";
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
      const { data: before } = await supabase
        .from("players")
        .select("photo_path, photo_consent")
        .eq("id", id)
        .single();
      // Maloljetnik bez dane privole ne smije imati javnu fotografiju.
      const dropPhoto = isMinor && before?.photo_path && before.photo_consent !== "granted";
      const { error } = await supabase
        .from("players")
        .update(dropPhoto ? { ...row, photo_path: null } : row)
        .eq("id", id);
      if (error) return dbFailure(error);
      if (dropPhoto) {
        await removeMedia(supabase, [before.photo_path]);
        note += " Fotografija je uklonjena jer nema privole roditelja.";
      }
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
    const { data: files } = await supabase
      .from("players")
      .select("photo_path, consent_document_path")
      .eq("id", id)
      .single();
    const { error } = await supabase.from("players").delete().eq("id", id);
    if (error) return dbFailure(error);
    if (files) {
      await removeMedia(supabase, [files.photo_path]);
      if (files.consent_document_path) {
        await supabase.storage.from("private").remove([files.consent_document_path]);
      }
    }
    updateTag(tags.players);
  } catch (e) {
    if (e instanceof AuthError) return failure(e.message);
    throw e;
  }
  redirect("/admin/igraci?obrisano=1");
}

/* ------------------------------------------------ privola i fotografija */

const consentSchema = z.object({
  photo_consent: z.enum(["none", "pending", "granted", "revoked"], {
    error: "Odaberite stanje privole.",
  }),
  consent_given_by: zOptionalText(160),
  consent_date: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.iso.date("Neispravan datum.").optional(),
  ),
  consent_scope: zOptionalText(500),
  consent_document_path: z.preprocess(
    (v) => (typeof v === "string" && v.trim() !== "" ? v.trim() : null),
    z.string().nullable(),
  ),
});

export async function savePlayerConsent(
  playerId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const { supabase } = await requireActionRole(EDITORS);
    const form = formObject(formData);
    const parsed = consentSchema.safeParse(form);
    if (!parsed.success) return zodFailure(parsed.error);
    const v = parsed.data;

    const { data: player } = await supabase
      .from("players")
      .select("is_minor, photo_path, consent_document_path")
      .eq("id", playerId)
      .single();
    if (!player) return failure("Igrač nije pronađen.");

    const errors: Record<string, string> = {};
    if (v.photo_consent === "granted") {
      if (!v.consent_date) errors.consent_date = "Upišite datum privole.";
      if (player.is_minor && !v.consent_given_by) {
        errors.consent_given_by = "Upišite tko je dao privolu (roditelj ili skrbnik).";
      }
    }
    const doc = v.consent_document_path;
    if (doc && doc !== player.consent_document_path && !isConsentDocPath(playerId, doc)) {
      errors.consent_document_path = "Neispravan dokument. Učitajte ga ponovno.";
    }

    const photoAllowed = !player.is_minor || v.photo_consent === "granted";
    const image = readImage(form, "photo_path", "igraci", player.photo_path, {
      requireConsent: false,
    });
    if (!image.ok) Object.assign(errors, image.fieldErrors);
    else if (image.path && image.path !== player.photo_path && !photoAllowed) {
      errors.photo_path = "Fotografija maloljetnika može se dodati tek uz danu privolu.";
    }
    if (Object.keys(errors).length) return failure("Provjerite označena polja.", errors);
    if (!image.ok) return failure("Provjerite označena polja.");

    // Bez privole (ili povučena privola) fotografija maloljetnika se briše.
    const photoPath = photoAllowed ? image.path : null;
    const { error } = await supabase
      .from("players")
      .update({
        photo_consent: v.photo_consent,
        consent_given_by: v.consent_given_by ?? null,
        consent_date: v.consent_date ?? null,
        consent_scope: v.consent_scope ?? null,
        consent_document_path: doc,
        photo_path: photoPath,
      })
      .eq("id", playerId);
    if (error) return dbFailure(error);

    const oldPhoto = player.photo_path !== photoPath ? player.photo_path : null;
    await removeMedia(supabase, [oldPhoto]);
    if (player.consent_document_path && player.consent_document_path !== doc) {
      await supabase.storage.from("private").remove([player.consent_document_path]);
    }
    updateTag(tags.players);
    return success(
      oldPhoto && !photoPath
        ? "Spremljeno. Fotografija je uklonjena jer više nema privole."
        : "Privola i fotografija su spremljeni.",
    );
  } catch (e) {
    if (e instanceof AuthError) return failure(e.message);
    throw e;
  }
}
