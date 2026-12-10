// Pretvorba zagrebačkog vremena (unos u adminu) u UTC (baza) i natrag.
// Pokretanje: npm run test:unit  (Node izravno učitava .ts datoteku)
import assert from "node:assert/strict";
import { test } from "node:test";
import { isoToZagrebInput, zagrebInputToIso } from "../../src/lib/admin/zagreb-time.ts";

const cases = [
  ["zima (UTC+1)", "2026-12-19T19:00", "2026-12-19T18:00:00.000Z"],
  ["ljeto (UTC+2)", "2026-07-04T20:30", "2026-07-04T18:30:00.000Z"],
  ["dan prijelaza na ljetno", "2027-03-28T03:30", "2027-03-28T01:30:00.000Z"],
  ["dan prijelaza na zimsko", "2026-10-25T12:00", "2026-10-25T11:00:00.000Z"],
];

for (const [name, input, iso] of cases) {
  test(name, () => {
    assert.equal(zagrebInputToIso(input), iso);
    assert.equal(isoToZagrebInput(iso), input);
  });
}

test("neispravan unos vraća null", () => {
  assert.equal(zagrebInputToIso("krivo"), null);
  assert.equal(zagrebInputToIso("2026-12-19"), null);
});

test("prazna vrijednost iz baze daje prazno polje", () => {
  assert.equal(isoToZagrebInput(null), "");
});
