import assert from "node:assert/strict";
import { test } from "node:test";
import { looksLikeBot, normalizeEmail } from "../../src/lib/forms/spam.ts";

const now = 1_000_000;

test("ispunjeno skriveno polje = bot", () => {
  assert.ok(looksLikeBot({ website: "http://spam", started_at: String(now - 60_000) }, now));
});

test("prebrzo poslan ili bez vremena početka = bot", () => {
  assert.ok(looksLikeBot({ started_at: String(now - 500) }, now));
  assert.ok(looksLikeBot({}, now));
  assert.ok(looksLikeBot({ started_at: "0" }, now));
});

test("čovjek koji je pisao nekoliko sekundi prolazi", () => {
  assert.ok(!looksLikeBot({ website: "", started_at: String(now - 8_000) }, now));
});

test("e-mail se sprema malim slovima bez razmaka", () => {
  assert.equal(normalizeEmail("  Ana.Horvat@Example.HR "), "ana.horvat@example.hr");
});
