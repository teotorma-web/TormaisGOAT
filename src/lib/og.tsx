import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Grb kao data URL za ImageResponse (slike za dijeljenje i ikone). */
export async function logoDataUrl() {
  const png = await readFile(join(process.cwd(), "public/brand/kk-koprivnica-logo.png"));
  return `data:image/png;base64,${png.toString("base64")}`;
}

/** Omjer izvornog grba (309 × 353). */
export const LOGO_RATIO = 309 / 353;

/** Naslovni font (Barlow Condensed) za ImageResponse – podržava č, ć, š, ž, đ. */
export async function displayFonts() {
  const dir = join(process.cwd(), "src/assets/fonts");
  const [bold, extraBold] = await Promise.all([
    readFile(join(dir, "BarlowCondensed-Bold.ttf")),
    readFile(join(dir, "BarlowCondensed-ExtraBold.ttf")),
  ]);
  return [
    { name: "Barlow", data: bold, weight: 700 as const, style: "normal" as const },
    { name: "Barlow", data: extraBold, weight: 800 as const, style: "normal" as const },
  ];
}
