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
  zOptionalText,
  zOptionalUuid,
  zSlug,
  zText,
  type ActionState,
} from "@/lib/admin/form";
import { publishPendingPhoto, removeMedia, unpublishPhoto } from "@/lib/admin/media";
import { isGalleryPhotoPath, isPendingPath } from "@/lib/admin/media-paths";
import { AuthError, can, EDITORS, requireActionRole, STAFF } from "@/lib/auth";
import { tags } from "@/lib/data/client";

async function guarded(fn: () => Promise<ActionState>): Promise<ActionState> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof AuthError) return failure(e.message);
    throw e;
  }
}

/* ---------------------------------------------------------------- galerija */

const gallerySchema = z.object({
  title: zText("Naslov", 160),
  slug: z.preprocess((v) => (typeof v === "string" ? v.trim().toLowerCase() : v), z.string()),
  description: zOptionalText(1000),
  event_date: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.iso.date("Neispravan datum.").optional(),
  ),
  team_id: zOptionalUuid,
  status: z.enum(["draft", "published", "archived"]).optional(),
});

export async function saveGallery(id: string | null, _prev: ActionState, formData: FormData) {
  return guarded(async () => {
    const { user, supabase } = await requireActionRole(STAFF);
    const parsed = gallerySchema.safeParse(formObject(formData));
    if (!parsed.success) return zodFailure(parsed.error);
    const v = parsed.data;

    const slug = v.slug || slugify(v.title);
    const slugCheck = zSlug.safeParse(slug);
    if (!slugCheck.success) {
      return failure("Provjerite označena polja.", { slug: slugCheck.error.issues[0].message });
    }

    // Objavu (i povlačenje) odobrava urednik; fotograf priprema galeriju kao nacrt.
    const row: {
      title: string;
      slug: string;
      description: string | null;
      event_date: string | null;
      team_id: string | null;
      status?: "draft" | "published" | "archived";
    } = {
      title: v.title,
      slug,
      description: v.description ?? null,
      event_date: v.event_date ?? null,
      team_id: v.team_id ?? null,
    };
    if (can(user, EDITORS) && v.status) row.status = v.status;

    if (id) {
      const { error } = await supabase.from("galleries").update(row).eq("id", id);
      if (error) return dbFailure(error);
      updateTag(tags.galleries);
      return success("Galerija je spremljena.");
    }
    const { data, error } = await supabase
      .from("galleries")
      .insert({ ...row, status: row.status ?? "draft" })
      .select("id")
      .single();
    if (error) return dbFailure(error);
    updateTag(tags.galleries);
    redirect(`/admin/galerije/${data.id}?spremljeno=1`);
  });
}

export async function deleteGallery(id: string, _prev: ActionState): Promise<ActionState> {
  const result = await guarded(async () => {
    const { supabase } = await requireActionRole(EDITORS);
    const { data: photos } = await supabase
      .from("photos")
      .select("storage_path")
      .eq("gallery_id", id);
    const { error } = await supabase.from("galleries").delete().eq("id", id);
    if (error) return dbFailure(error);
    await removeMedia(
      supabase,
      (photos ?? []).map((p) => p.storage_path),
    );
    updateTag(tags.galleries);
    return success("Obrisano.");
  });
  if (result.ok) redirect("/admin/galerije?obrisano=1");
  return result;
}

/* ------------------------------------------------------------- fotografije */

const uploadedSchema = z
  .array(
    z.object({
      path: z.string(),
      width: z.number().int().positive().max(10000),
      height: z.number().int().positive().max(10000),
    }),
  )
  .min(1)
  .max(100);

/**
 * Upis fotografija koje je preglednik već učitao u Storage. Fotografije s
 * maloljetnicima moraju biti u privatnom bucketu (pending/), ostale u javnom.
 */
export async function registerPhotos(
  galleryId: string,
  containsMinors: boolean,
  uploaded: unknown,
): Promise<ActionState> {
  return guarded(async () => {
    const { supabase } = await requireActionRole(STAFF);
    const parsed = uploadedSchema.safeParse(uploaded);
    if (!parsed.success || !z.uuid().safeParse(galleryId).success) {
      return failure("Neispravan popis fotografija.");
    }
    for (const p of parsed.data) {
      if (!isGalleryPhotoPath(galleryId, p.path) || isPendingPath(p.path) !== containsMinors) {
        return failure("Neispravna putanja fotografije. Učitajte ponovno.");
      }
    }

    const { data: last } = await supabase
      .from("photos")
      .select("sort_order")
      .eq("gallery_id", galleryId)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    const start = (last?.sort_order ?? 0) + 1;

    const { error } = await supabase.from("photos").insert(
      parsed.data.map((p, i) => ({
        gallery_id: galleryId,
        storage_path: p.path,
        width: p.width,
        height: p.height,
        contains_minors: containsMinors,
        sort_order: start + i,
      })),
    );
    if (error) {
      await removeMedia(
        supabase,
        parsed.data.map((p) => p.path),
      );
      return dbFailure(error);
    }
    updateTag(tags.galleries);
    const n = parsed.data.length;
    return success(
      containsMinors
        ? `Učitano ${n}. Fotografije s maloljetnicima ostaju skrivene dok urednik ne potvrdi privolu.`
        : `Učitano ${n}.`,
    );
  });
}

const photoSchema = z.object({
  alt: zOptionalText(250),
  caption: zOptionalText(300),
  contains_minors: zCheckbox,
});

export async function updatePhoto(photoId: string, _prev: ActionState, formData: FormData) {
  return guarded(async () => {
    const { supabase } = await requireActionRole(STAFF);
    const parsed = photoSchema.safeParse(formObject(formData));
    if (!parsed.success) return zodFailure(parsed.error);
    const v = parsed.data;

    const { data: photo } = await supabase
      .from("photos")
      .select("storage_path, contains_minors, consent_confirmed")
      .eq("id", photoId)
      .single();
    if (!photo) return failure("Fotografija nije pronađena.");

    // Datoteka mora biti u bucketu koji odgovara stanju privole.
    const shouldBePublic = !v.contains_minors || photo.consent_confirmed;
    const moved = shouldBePublic
      ? await publishPendingPhoto(supabase, photo.storage_path)
      : await unpublishPhoto(supabase, photo.storage_path);
    if ("error" in moved) return failure(moved.error ?? "Greška.");

    const { error } = await supabase
      .from("photos")
      .update({
        alt: v.alt ?? null,
        caption: v.caption ?? null,
        contains_minors: v.contains_minors,
        storage_path: moved.path,
      })
      .eq("id", photoId);
    if (error) return dbFailure(error);
    if (moved.previous) await removeMedia(supabase, [moved.previous]);
    updateTag(tags.galleries);
    return success("Spremljeno.");
  });
}

/** Urednik potvrđuje (ili povlači) privolu za fotografiju s maloljetnicima. */
export async function setPhotoConsent(photoId: string, confirmed: boolean, _prev: ActionState) {
  return guarded(async () => {
    const { supabase } = await requireActionRole(EDITORS);
    const { data: photo } = await supabase
      .from("photos")
      .select("storage_path, contains_minors")
      .eq("id", photoId)
      .single();
    if (!photo) return failure("Fotografija nije pronađena.");

    const moved =
      confirmed || !photo.contains_minors
        ? await publishPendingPhoto(supabase, photo.storage_path)
        : await unpublishPhoto(supabase, photo.storage_path);
    if ("error" in moved) return failure(moved.error ?? "Greška.");

    const { error } = await supabase
      .from("photos")
      .update({ consent_confirmed: confirmed, storage_path: moved.path })
      .eq("id", photoId);
    if (error) return dbFailure(error);
    if (moved.previous) await removeMedia(supabase, [moved.previous]);
    updateTag(tags.galleries);
    return success(
      confirmed
        ? "Privola potvrđena. Fotografija je javna u objavljenoj galeriji."
        : "Privola povučena. Fotografija više nije javna.",
    );
  });
}

export async function setCover(galleryId: string, photoId: string, _prev: ActionState) {
  return guarded(async () => {
    const { supabase } = await requireActionRole(STAFF);
    const { error } = await supabase
      .from("galleries")
      .update({ cover_photo_id: photoId })
      .eq("id", galleryId);
    if (error) return dbFailure(error);
    updateTag(tags.galleries);
    return success("Naslovna fotografija je postavljena.");
  });
}

export async function deletePhoto(photoId: string, _prev: ActionState) {
  return guarded(async () => {
    const { supabase } = await requireActionRole(STAFF);
    const { data: photo } = await supabase
      .from("photos")
      .select("storage_path")
      .eq("id", photoId)
      .single();
    const { error } = await supabase.from("photos").delete().eq("id", photoId);
    if (error) return dbFailure(error);
    if (photo) await removeMedia(supabase, [photo.storage_path]);
    updateTag(tags.galleries);
    return success("Fotografija je obrisana.");
  });
}
