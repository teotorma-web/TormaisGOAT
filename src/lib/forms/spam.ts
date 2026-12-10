/**
 * Zaštita javnih obrazaca od botova bez kolačića i bez praćenja:
 * skriveno polje "website" (ljudi ga ne vide) i najkraće vrijeme ispunjavanja.
 */
export const HONEYPOT = "website";
export const STARTED = "started_at";

export function looksLikeBot(form: Record<string, FormDataEntryValue>, now: number, minMs = 2500) {
  if (typeof form[HONEYPOT] === "string" && form[HONEYPOT].trim() !== "") return true;
  const started = Number(form[STARTED]);
  if (!Number.isFinite(started) || started <= 0) return true; // obrazac poslan bez JavaScripta
  return now - started < minMs;
}

/** Adrese spremamo malim slovima da ista adresa ne bude upisana dvaput. */
export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}
