/*
 * Putanje datoteka u Supabase Storageu. Dijele ih preglednik (učitavanje) i
 * server (provjera prije upisa u bazu), pa ovdje nema ničega samo-serverskog.
 *
 *   media/<mapa>/<uuid>.webp|jpg  javni bucket (objavljive slike)
 *   private/pending/<galerija>/…  fotografije s maloljetnicima prije privole
 *   private/privole/<igrač>/…     dokumenti o privoli (samo urednici)
 */

export const MEDIA_FOLDERS = [
  "galerije",
  "igraci",
  "vijesti",
  "sponzori",
  "momcadi",
  "povijest",
] as const;
export type MediaFolder = (typeof MEDIA_FOLDERS)[number];

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

/** Fotografije s maloljetnicima čekaju privolu u privatnom bucketu. */
export const PENDING_PREFIX = "pending/";

export function isPendingPath(path: string) {
  return path.startsWith(PENDING_PREFIX);
}

/** Je li putanja nova slika u javnom bucketu u zadanoj mapi (npr. "sponzori/<uuid>.webp"). */
export function isMediaPath(folder: MediaFolder, path: string, sub?: string) {
  const dir = sub ? `${folder}/${sub}` : folder;
  return new RegExp(`^${dir}/${UUID}\\.(webp|jpg)$`).test(path);
}

/** Fotografija galerije: javna (galerije/<id>/…) ili na čekanju (pending/<id>/…). */
export function isGalleryPhotoPath(galleryId: string, path: string) {
  return new RegExp(`^(galerije|pending)/${galleryId}/${UUID}\\.(webp|jpg)$`).test(path);
}

export function isConsentDocPath(playerId: string, path: string) {
  return new RegExp(`^privole/${playerId}/${UUID}\\.(pdf|webp|jpg)$`).test(path);
}

/**
 * Koliko dugo CDN smije čuvati javnu datoteku (sekunde). Fotografije ljudi
 * kratko, da povlačenje privole ili brisanje djeluje u roku od par minuta.
 */
export function cacheSeconds(folder: string) {
  return folder === "galerije" || folder === "igraci" ? "300" : "3600";
}
