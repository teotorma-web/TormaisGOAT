"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import {
  dbFailure,
  failure,
  formObject,
  success,
  zodFailure,
  zOptionalEmail,
  zOptionalInt,
  zOptionalText,
  zOptionalUrl,
  zText,
  type ActionState,
} from "@/lib/admin/form";
import { ADMINS, AuthError, requireActionRole } from "@/lib/auth";
import { tags } from "@/lib/data/client";

export const SOCIAL_KEYS = ["facebook", "instagram", "youtube", "tiktok"] as const;

const settingsSchema = z.object({
  club_name: zText("Naziv kluba", 120),
  founded_year: zOptionalInt(1900, 2100),
  address: zOptionalText(300),
  email: zOptionalEmail,
  phone: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z
      .string()
      .trim()
      .regex(/^[+\d][\d\s/()-]{5,24}$/, "Unesite valjan broj telefona (npr. +385 48 123 456).")
      .optional(),
  ),
  home_venue: zOptionalText(200),
  enrollment_info: zOptionalText(4000),
  facebook: zOptionalUrl,
  instagram: zOptionalUrl,
  youtube: zOptionalUrl,
  tiktok: zOptionalUrl,
});

export async function saveSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const { supabase } = await requireActionRole(ADMINS);
    const parsed = settingsSchema.safeParse(formObject(formData));
    if (!parsed.success) return zodFailure(parsed.error);
    const v = parsed.data;

    const social_links: Record<string, string> = {};
    for (const k of SOCIAL_KEYS) if (v[k]) social_links[k] = v[k];

    const { error } = await supabase
      .from("site_settings")
      .update({
        club_name: v.club_name,
        founded_year: v.founded_year ?? null,
        address: v.address ?? null,
        email: v.email ?? null,
        phone: v.phone ?? null,
        home_venue: v.home_venue ?? null,
        enrollment_info: v.enrollment_info ?? null,
        social_links,
      })
      .eq("id", 1);
    if (error) return dbFailure(error);
    updateTag(tags.settings);
    return success("Podaci kluba su spremljeni.");
  } catch (e) {
    if (e instanceof AuthError) return failure(e.message);
    throw e;
  }
}
