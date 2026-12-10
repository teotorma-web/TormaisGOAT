import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/types/database";
import { isMediaPath, isPendingPath, PENDING_PREFIX, type MediaFolder } from "./media-paths";

type Client = SupabaseClient<Database>;

/**
 * Polje forme s putanjom slike iz ImageFielda. Prazno = bez slike.
 * Prihvaća samo nove datoteke iz očekivane mape ili postojeću vrijednost
 * (da se ne može podmetnuti tuđa putanja).
 */
export function zImagePath(folder: MediaFolder, current: string | null) {
  return z.preprocess(
    (v) => (typeof v === "string" && v.trim() !== "" ? v.trim() : null),
    z
      .string()
      .refine(
        (p) => p === current || isMediaPath(folder, p),
        "Neispravna slika. Učitajte je ponovno.",
      )
      .nullable(),
  );
}

/** Briše datoteke iz javnog bucketa (greške samo bilježi: zapis je važniji od datoteke). */
export async function removeMedia(supabase: Client, paths: (string | null | undefined)[]) {
  const media = paths.filter((p): p is string => !!p && !isPendingPath(p));
  const pending = paths.filter((p): p is string => !!p && isPendingPath(p));
  if (media.length) {
    const { error } = await supabase.storage.from("media").remove(media);
    if (error) console.error("[media] brisanje media:", error.message);
  }
  if (pending.length) {
    const { error } = await supabase.storage.from("private").remove(pending);
    if (error) console.error("[media] brisanje private:", error.message);
  }
}

/** Nakon potvrđene privole: private/pending/<g>/<f> → media/galerije/<g>/<f>. */
export async function publishPendingPhoto(supabase: Client, path: string) {
  if (!isPendingPath(path)) return { path };
  const target = `galerije/${path.slice(PENDING_PREFIX.length)}`;

  const { data: file, error: dlError } = await supabase.storage.from("private").download(path);
  if (dlError || !file) return { error: "Fotografija na čekanju nije pronađena." };

  const { error: upError } = await supabase.storage
    .from("media")
    .upload(target, file, {
      contentType: file.type || "image/webp",
      upsert: true,
      cacheControl: "300",
    });
  if (upError) {
    console.error("[media] premještanje:", upError.message);
    return { error: "Premještanje fotografije nije uspjelo." };
  }
  return { path: target, previous: path };
}

/** Povlačenje privole: media/galerije/<g>/<f> → private/pending/<g>/<f> (nije više javno). */
export async function unpublishPhoto(supabase: Client, path: string) {
  if (isPendingPath(path)) return { path };
  const target = `${PENDING_PREFIX}${path.replace(/^galerije\//, "")}`;

  const { data: file, error: dlError } = await supabase.storage.from("media").download(path);
  if (dlError || !file) return { error: "Fotografija nije pronađena." };
  const { error: upError } = await supabase.storage
    .from("private")
    .upload(target, file, { contentType: file.type || "image/webp", upsert: true });
  if (upError) return { error: "Skrivanje fotografije nije uspjelo." };
  return { path: target, previous: path };
}

/** Kratkotrajne poveznice za pregled privatnih datoteka u adminu (samo osoblje). */
export async function signedUrls(supabase: Client, paths: string[], seconds = 600) {
  if (!paths.length) return new Map<string, string>();
  const { data } = await supabase.storage.from("private").createSignedUrls(paths, seconds);
  return new Map(
    (data ?? []).filter((d) => d.signedUrl && d.path).map((d) => [d.path!, d.signedUrl]),
  );
}

export type ImageInput =
  | { ok: true; path: string | null; replaced: string | null }
  | { ok: false; fieldErrors: Record<string, string> };

/**
 * Čita polje ImageFielda iz forme: provjerava putanju i, za novu sliku,
 * potvrdu o maloljetnicima/privoli. `replaced` je stara datoteka koju treba
 * obrisati NAKON uspješnog spremanja zapisa.
 */
export function readImage(
  form: Record<string, unknown>,
  name: string,
  folder: MediaFolder,
  current: string | null,
  { requireConsent = true } = {},
): ImageInput {
  const parsed = zImagePath(folder, current).safeParse(form[name]);
  if (!parsed.success)
    return { ok: false, fieldErrors: { [name]: parsed.error.issues[0].message } };
  const path = parsed.data;
  const changed = path !== current;
  if (requireConsent && changed && path && form[`${name}_privola`] !== "on") {
    return {
      ok: false,
      fieldErrors: {
        [`${name}_privola`]: "Bez ove potvrde slika se ne može objaviti.",
      },
    };
  }
  return { ok: true, path, replaced: changed ? current : null };
}
