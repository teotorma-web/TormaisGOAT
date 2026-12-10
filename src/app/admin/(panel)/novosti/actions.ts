"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  dbFailure,
  failure,
  formObject,
  slugify,
  success,
  zodFailure,
  zOptionalText,
  zOptionalUuid,
  zSlug,
  zText,
  type ActionState,
} from "@/lib/admin/form";
import { readImage, removeMedia } from "@/lib/admin/media";
import { zagrebInputToIso } from "@/lib/admin/zagreb-time";
import { AuthError, EDITORS, requireActionRole } from "@/lib/auth";
import { tags } from "@/lib/data/client";
import type { Json } from "@/types/database";

const MAX_CONTENT = 300_000; // ~300 kB JSON-a je više nego dovoljno za članak

const contentSchema = z.preprocess(
  (v) => {
    if (typeof v !== "string" || v.trim() === "") return null;
    if (v.length > MAX_CONTENT) return "__prevelik__";
    try {
      return JSON.parse(v);
    } catch {
      return "__neispravan__";
    }
  },
  z.union(
    [z.null(), z.looseObject({ type: z.literal("doc"), content: z.array(z.unknown()).optional() })],
    { error: "Tekst članka nije ispravan ili je predugačak." },
  ),
);

const newsSchema = z.object({
  title: zText("Naslov", 160),
  slug: z.preprocess((v) => (typeof v === "string" ? v.trim().toLowerCase() : v), z.string()),
  excerpt: zOptionalText(400),
  content: contentSchema,
  team_id: zOptionalUuid,
  cover_alt: zOptionalText(250),
  status: z.enum(["draft", "published", "archived"], { error: "Odaberite status." }),
  published_at: z.string().optional(),
});

export async function saveNews(
  id: string | null,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const { supabase } = await requireActionRole(EDITORS);
    const form = formObject(formData);
    const parsed = newsSchema.safeParse(form);
    if (!parsed.success) return zodFailure(parsed.error);
    const v = parsed.data;

    let currentCover: string | null = null;
    if (id) {
      const { data } = await supabase
        .from("news_articles")
        .select("cover_image_path")
        .eq("id", id)
        .single();
      currentCover = data?.cover_image_path ?? null;
    }
    const cover = readImage(form, "cover_image_path", "vijesti", currentCover);
    if (!cover.ok) return failure("Provjerite označena polja.", cover.fieldErrors);
    if (cover.path && !v.cover_alt) {
      return failure("Provjerite označena polja.", {
        cover_alt: "Opišite fotografiju (za slabovidne i tražilice).",
      });
    }

    const slug = v.slug || slugify(v.title);
    const slugCheck = zSlug.safeParse(slug);
    if (!slugCheck.success) {
      return failure("Provjerite označena polja.", { slug: slugCheck.error.issues[0].message });
    }

    let publishedAt: string | null = null;
    if (v.published_at) {
      publishedAt = zagrebInputToIso(v.published_at);
      if (!publishedAt)
        return failure("Provjerite označena polja.", { published_at: "Neispravan datum." });
    }
    // Objava bez datuma = objava odmah (baza traži datum za objavljene vijesti).
    if (v.status === "published" && !publishedAt) publishedAt = new Date().toISOString();

    const row = {
      title: v.title,
      slug,
      excerpt: v.excerpt ?? null,
      content: v.content as Json | null,
      team_id: v.team_id ?? null,
      status: v.status,
      published_at: publishedAt,
      cover_image_path: cover.path,
      cover_alt: cover.path ? (v.cover_alt ?? null) : null,
    };

    if (id) {
      const { error } = await supabase.from("news_articles").update(row).eq("id", id);
      if (error) return dbFailure(error);
      await removeMedia(supabase, [cover.replaced]);
      updateTag(tags.news);
      return success(
        v.status === "published" ? "Vijest je spremljena i objavljena." : "Vijest je spremljena.",
      );
    }

    const { data, error } = await supabase.from("news_articles").insert(row).select("id").single();
    if (error) return dbFailure(error);
    updateTag(tags.news);
    redirect(`/admin/novosti/${data.id}?spremljeno=1`);
  } catch (e) {
    if (e instanceof AuthError) return failure(e.message);
    throw e;
  }
}

export async function deleteNews(id: string, _prev: ActionState): Promise<ActionState> {
  try {
    const { supabase } = await requireActionRole(EDITORS);
    const { data } = await supabase
      .from("news_articles")
      .select("cover_image_path")
      .eq("id", id)
      .single();
    const { error } = await supabase.from("news_articles").delete().eq("id", id);
    if (error) return dbFailure(error);
    await removeMedia(supabase, [data?.cover_image_path]);
    updateTag(tags.news);
  } catch (e) {
    if (e instanceof AuthError) return failure(e.message);
    throw e;
  }
  redirect("/admin/novosti?obrisano=1");
}
