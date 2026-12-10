// Bez uvoza drugih modula, da se datoteka može izravno testirati (tests/unit).
const TIME_ZONE = "Europe/Zagreb";

/*
 * Polje <input type="datetime-local"> nema vremensku zonu. Djelatnici unose
 * zagrebačko vrijeme, a baza sprema UTC. Ove funkcije pretvaraju u oba smjera
 * i ispravno računaju ljetno/zimsko vrijeme.
 */

const parts = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function zagrebParts(date: Date) {
  const p = Object.fromEntries(parts.formatToParts(date).map((x) => [x.type, x.value]));
  return { y: +p.year, mo: +p.month, d: +p.day, h: +p.hour, mi: +p.minute };
}

/** ISO (UTC) iz baze → "2026-12-19T19:00" za datetime-local polje. */
export function isoToZagrebInput(iso: string | null | undefined) {
  if (!iso) return "";
  const { y, mo, d, h, mi } = zagrebParts(new Date(iso));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${y}-${pad(mo)}-${pad(d)}T${pad(h)}:${pad(mi)}`;
}

/** "2026-12-19T19:00" (zagrebačko vrijeme) → ISO u UTC-u. Vraća null ako nije valjano. */
export function zagrebInputToIso(value: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!m) return null;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const wanted = Date.UTC(y, mo - 1, d, h, mi);
  // Prva procjena pa korekcija za stvarni pomak zone u tom trenutku.
  let guess = wanted;
  for (let i = 0; i < 2; i++) {
    const p = zagrebParts(new Date(guess));
    const shown = Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi);
    guess += wanted - shown;
  }
  return new Date(guess).toISOString();
}
