import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Grb kao data URL za ImageResponse (slike za dijeljenje i ikone). */
export async function logoDataUrl() {
  const png = await readFile(join(process.cwd(), "public/brand/kk-koprivnica-logo.png"));
  return `data:image/png;base64,${png.toString("base64")}`;
}

/** Omjer izvornog grba (309 × 353). */
export const LOGO_RATIO = 309 / 353;
