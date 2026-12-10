import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader, Pill } from "@/components/admin/ui";
import { teamOptions } from "@/lib/admin/options";
import { isoToZagrebInput } from "@/lib/admin/zagreb-time";
import { EDITORS, requirePageRole } from "@/lib/auth";
import { NewsForm } from "../news-form";

export const metadata: Metadata = { title: "Uredi vijest" };

export default async function Page({ params, searchParams }: PageProps<"/admin/novosti/[id]">) {
  const { supabase } = await requirePageRole(EDITORS);
  const { id } = await params;
  const saved = (await searchParams).spremljeno === "1";

  const { data: article } = await supabase
    .from("news_articles")
    .select(
      "id, title, slug, excerpt, content, team_id, status, published_at, is_demo, updated_at, cover_image_path, cover_alt",
    )
    .eq("id", id)
    .maybeSingle();
  if (!article) notFound();
  const teams = await teamOptions(supabase);

  return (
    <>
      <PageHeader
        title="Uredi vijest"
        back={{ href: "/admin/novosti", label: "Novosti" }}
        actions={article.is_demo && <Pill tone="yellow">DEMO zapis</Pill>}
      />
      {saved && (
        <p role="status" className="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
          Vijest je spremljena.
        </p>
      )}
      <NewsForm
        values={{ ...article, published_at: isoToZagrebInput(article.published_at) }}
        teams={teams}
      />
    </>
  );
}
