import assert from "node:assert/strict";
import { test } from "node:test";
import { slugify } from "../../src/lib/admin/form.ts";

test("hrvatski znakovi postaju ASCII", () => {
  assert.equal(slugify("Đurđevac – Čakovec: Šibenik Žuti"), "durdevac-cakovec-sibenik-zuti");
});

test("razmaci i interpunkcija postaju jedna crtica, bez crtica na rubovima", () => {
  assert.equal(slugify("  Pobjeda!!  u   produžetku  "), "pobjeda-u-produzetku");
});

test("brojevi ostaju", () => {
  assert.equal(slugify("Sezona 2026/27"), "sezona-2026-27");
});

test("duljina je ograničena na 120 znakova", () => {
  assert.ok(slugify("a".repeat(300)).length <= 120);
});
