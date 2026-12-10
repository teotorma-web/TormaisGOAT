import { z } from "zod";

import type { ActionState } from "./action-state";

export type { ActionState };

export function success(message: string): ActionState {
  return { ok: true, message, at: Date.now() };
}

export function failure(message: string, fieldErrors?: Record<string, string>): ActionState {
  return { ok: false, message, fieldErrors, at: Date.now() };
}

/** Prva poruka za svako polje iz zod greške. */
export function zodFailure(error: z.ZodError): ActionState {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return failure("Provjerite označena polja.", fieldErrors);
}

/** Pretvara greške baze u razumljive poruke (bez tehničkih detalja). */
export function dbFailure(error: { code?: string; message: string }): ActionState {
  console.error("[admin] greška baze:", error.code, error.message);
  switch (error.code) {
    case "23505":
      return failure("Zapis s tim nazivom ili adresom (slug) već postoji.");
    case "23503":
      return failure("Zapis se ne može obrisati ili spremiti jer je povezan s drugim podacima.");
    case "23514":
      return failure("Podaci nisu valjani (npr. rezultat ne smije biti neriješen).");
    case "42501":
      return failure("Nemate ovlasti za ovu radnju.");
    default:
      return failure("Spremanje nije uspjelo. Pokušajte ponovno.");
  }
}

/* ----------------------------------------------------------- zod pomagači */

const blankToUndefined = (v: unknown) =>
  typeof v === "string" && v.trim() === "" ? undefined : typeof v === "string" ? v.trim() : v;

export const zText = (label: string, max = 200) =>
  z
    .string({ error: `${label} je obavezno.` })
    .trim()
    .min(1, `${label} je obavezno.`)
    .max(max, `${label} smije imati najviše ${max} znakova.`);

export const zOptionalText = (max = 2000) =>
  z.preprocess(blankToUndefined, z.string().max(max, `Najviše ${max} znakova.`).optional());

export const zOptionalUuid = z.preprocess(blankToUndefined, z.uuid().optional());
export const zUuid = (label: string) => z.uuid({ error: `Odaberite: ${label.toLowerCase()}.` });

export const zOptionalInt = (min: number, max: number) =>
  z.preprocess(
    blankToUndefined,
    z.coerce
      .number({ error: "Unesite broj." })
      .int("Unesite cijeli broj.")
      .min(min, `Najmanje ${min}.`)
      .max(max, `Najviše ${max}.`)
      .optional(),
  );

export const zInt = (min: number, max: number) =>
  z.coerce
    .number({ error: "Unesite broj." })
    .int("Unesite cijeli broj.")
    .min(min, `Najmanje ${min}.`)
    .max(max, `Najviše ${max}.`);

export const zCheckbox = z.preprocess((v) => v === "on" || v === "true", z.boolean());

export const zOptionalUrl = z.preprocess(
  blankToUndefined,
  z.url({ protocol: /^https?$/, error: "Unesite potpunu adresu (https://…)." }).optional(),
);

export const zOptionalEmail = z.preprocess(
  blankToUndefined,
  z.email("Unesite valjanu e-mail adresu.").optional(),
);

export const zSlug = z
  .string()
  .trim()
  .min(1, "Adresa (slug) je obavezna.")
  .max(120)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Samo mala slova, brojke i crtice (npr. seniori-2026).");

/** FormData → običan objekt (bez internih $ACTION_ polja). */
export function formObject(formData: FormData) {
  const out: Record<string, FormDataEntryValue> = {};
  for (const [k, v] of formData.entries()) if (!k.startsWith("$ACTION")) out[k] = v;
  return out;
}

/** Croatian-friendly slug: "Đurđevac – Seniori" → "durdevac-seniori". */
export function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}
