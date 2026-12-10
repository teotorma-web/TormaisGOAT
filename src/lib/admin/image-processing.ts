/*
 * Obrada slike u pregledniku prije učitavanja:
 *  - smanjenje na razumnu veličinu (brže stranice, manja potrošnja pohrane),
 *  - ispravna orijentacija s mobitela,
 *  - pretvaranje u WebP, čime se UKLANJAJU metapodaci (EXIF): GPS lokacija,
 *    model mobitela, vrijeme snimanja. Važno za zaštitu djece i igrača.
 */

export type ProcessedImage = {
  blob: Blob;
  width: number;
  height: number;
  /** "webp", ili "jpg" u preglednicima koji ne znaju spremiti WebP (Safari). */
  ext: "webp" | "jpg";
  contentType: "image/webp" | "image/jpeg";
};

export class ImageError extends Error {}

export async function processImage(
  file: File,
  { maxSize = 2400, quality = 0.85 }: { maxSize?: number; quality?: number } = {},
): Promise<ProcessedImage> {
  if (!file.type.startsWith("image/")) throw new ImageError(`${file.name}: nije slika.`);
  if (file.size > 40 * 1024 * 1024)
    throw new ImageError(`${file.name}: datoteka je veća od 40 MB.`);

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new ImageError(
      `${file.name}: preglednik ne može otvoriti ovu sliku (npr. HEIC s iPhonea). Spremite je kao JPG i pokušajte ponovno.`,
    );
  }

  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new ImageError("Preglednik ne podržava obradu slika.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const encode = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  const webp = await encode("image/webp");
  if (webp?.type === "image/webp") {
    return { blob: webp, width, height, ext: "webp", contentType: "image/webp" };
  }
  // Safari ne sprema WebP: JPEG je jednako "čist" (novo kodiranje, bez EXIF-a).
  const jpeg = await encode("image/jpeg");
  if (!jpeg) throw new ImageError("Preglednik ne može obraditi sliku.");
  return { blob: jpeg, width, height, ext: "jpg", contentType: "image/jpeg" };
}
