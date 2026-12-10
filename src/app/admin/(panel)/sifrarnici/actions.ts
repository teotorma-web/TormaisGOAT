"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import {
  dbFailure,
  failure,
  formObject,
  slugify,
  success,
  zCheckbox,
  zodFailure,
  zOptionalInt,
  zOptionalText,
  zOptionalUrl,
  zText,
  type ActionState,
} from "@/lib/admin/form";
import { isLookupKind, lookups, type LookupField } from "@/lib/admin/lookups";
import { AuthError, EDITORS, requireActionRole } from "@/lib/auth";

const zDate = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
  z.iso.date("Neispravan datum.").optional(),
);

function fieldSchema(f: LookupField) {
  switch (f.type) {
    case "checkbox":
      return zCheckbox;
    case "number":
      return zOptionalInt(f.min ?? 0, f.max ?? 9999);
    case "date":
      return zDate;
    case "url":
      return zOptionalUrl;
    case "select":
      return f.options
        ? z.enum(f.options.map((o) => o.value) as [string, ...string[]], {
            error: `Odaberite: ${f.label.toLowerCase()}.`,
          })
        : z.uuid({ error: `Odaberite: ${f.label.toLowerCase()}.` });
    default:
      return f.required ? zText(f.label, f.max ?? 200) : zOptionalText(f.max ?? 2000);
  }
}

/** Sprema zapis šifrarnika. Tablica i polja dolaze isključivo iz konfiguracije. */
export async function saveLookup(
  kind: string,
  id: string | null,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    if (!isLookupKind(kind)) return failure("Nepoznata vrsta zapisa.");
    const cfg = lookups[kind];
    const { supabase } = await requireActionRole(EDITORS);

    const shape = Object.fromEntries(cfg.fields.map((f) => [f.name, fieldSchema(f)]));
    const parsed = z.object(shape).safeParse(formObject(formData));
    if (!parsed.success) return zodFailure(parsed.error);

    // Prazna opcionalna polja spremaju se kao NULL (ne kao prazan tekst).
    const row: Record<string, unknown> = {};
    for (const f of cfg.fields)
      row[f.name] =
        parsed.data[f.name] ?? (f.type === "number" && f.name === "sort_order" ? 0 : null);
    if ("slugFrom" in cfg && cfg.slugFrom) row.slug = slugify(String(row[cfg.slugFrom]));

    if (kind === "sezone" && row.starts_on && row.ends_on && row.ends_on < row.starts_on) {
      return failure("Provjerite označena polja.", { ends_on: "Kraj mora biti nakon početka." });
    }

    // Lagana tipizacija: tablica je provjerena kroz konfiguraciju iznad.
    const table = supabase.from(cfg.table as "opponents");

    // Samo jedna tekuća sezona: najprije skini oznaku s ostalih.
    if (kind === "sezone" && row.is_current) {
      const { error } = await supabase
        .from("seasons")
        .update({ is_current: false })
        .eq("is_current", true)
        .neq("id", id ?? "00000000-0000-0000-0000-000000000000");
      if (error) return dbFailure(error);
    }

    const { error } = id
      ? await table.update(row as never).eq("id", id)
      : await table.insert(row as never);
    if (error) return dbFailure(error);

    for (const t of cfg.tags) updateTag(t);
    return success(
      id ? "Promjene su spremljene." : `Dodano: ${String(row[cfg.fields[0].name] ?? "")}.`,
    );
  } catch (e) {
    if (e instanceof AuthError) return failure(e.message);
    throw e;
  }
}

export async function deleteLookup(
  kind: string,
  id: string,
  _prev: ActionState,
): Promise<ActionState> {
  try {
    if (!isLookupKind(kind)) return failure("Nepoznata vrsta zapisa.");
    const cfg = lookups[kind];
    const { supabase } = await requireActionRole(EDITORS);

    // Brisanje sezone bi kaskadno obrisalo njezine momčadi i utakmice – ne dopuštamo.
    if (kind === "sezone") {
      const { count } = await supabase
        .from("teams")
        .select("id", { count: "exact", head: true })
        .eq("season_id", id);
      if (count) {
        return failure(
          "Sezona ima momčadi i utakmice pa se ne briše (time bi se obrisali i rezultati).",
        );
      }
    }

    const { error } = await supabase
      .from(cfg.table as "opponents")
      .delete()
      .eq("id", id);
    if (error) {
      if (error.code === "23503") {
        return failure("Ne može se obrisati: zapis se koristi (npr. u utakmicama ili momčadima).");
      }
      return dbFailure(error);
    }
    for (const t of cfg.tags) updateTag(t);
    return success("Obrisano.");
  } catch (e) {
    if (e instanceof AuthError) return failure(e.message);
    throw e;
  }
}
