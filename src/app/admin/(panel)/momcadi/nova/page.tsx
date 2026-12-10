import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import { categoryOptions, seasonOptions } from "@/lib/admin/options";
import { EDITORS, requirePageRole } from "@/lib/auth";
import { TeamForm } from "../team-forms";

export const metadata: Metadata = { title: "Nova momčad" };

export default async function Page() {
  const { supabase } = await requirePageRole(EDITORS);
  const [seasons, categories] = await Promise.all([
    seasonOptions(supabase),
    categoryOptions(supabase),
  ]);
  return (
    <>
      <PageHeader title="Nova momčad" back={{ href: "/admin/momcadi", label: "Momčadi" }} />
      <TeamForm values={{}} seasons={seasons} categories={categories} />
    </>
  );
}
