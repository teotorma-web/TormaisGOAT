import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isConsentDocPath,
  isGalleryPhotoPath,
  isMediaPath,
  isPendingPath,
} from "../../src/lib/admin/media-paths.ts";

const G = "11111111-2222-4333-8444-555555555555";
const F = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";

test("slika mora biti nova WebP datoteka u očekivanoj mapi", () => {
  assert.ok(isMediaPath("sponzori", `sponzori/${F}.webp`));
  assert.ok(!isMediaPath("sponzori", `vijesti/${F}.webp`));
  assert.ok(!isMediaPath("sponzori", `sponzori/../igraci/${F}.webp`));
  assert.ok(isMediaPath("sponzori", `sponzori/${F}.jpg`)); // Safari
  assert.ok(!isMediaPath("sponzori", `sponzori/${F}.svg`));
});

test("fotografija galerije pripada toj galeriji", () => {
  assert.ok(isGalleryPhotoPath(G, `galerije/${G}/${F}.webp`));
  assert.ok(isGalleryPhotoPath(G, `pending/${G}/${F}.webp`));
  assert.ok(!isGalleryPhotoPath(G, `galerije/${F}/${F}.webp`));
});

test("fotografije na čekanju prepoznaju se po mapi pending/", () => {
  assert.ok(isPendingPath(`pending/${G}/${F}.webp`));
  assert.ok(!isPendingPath(`galerije/${G}/${F}.webp`));
});

test("dokument privole samo za tog igrača, PDF ili WebP", () => {
  assert.ok(isConsentDocPath(G, `privole/${G}/${F}.pdf`));
  assert.ok(!isConsentDocPath(G, `privole/${F}/${F}.pdf`));
  assert.ok(!isConsentDocPath(G, `privole/${G}/${F}.exe`));
});
