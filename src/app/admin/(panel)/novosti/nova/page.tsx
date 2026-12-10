import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import { teamOptions } from "@/lib/admin/options";
import { EDITORS, requirePageRole } from "@/lib/auth";
import { NewsForm } from "../news-form";

export const metadata: Metadata = { title: "Nova vijest" };

export default async function Page() {
  const { supabase } = await requirePageRole(EDITORS);
  const teams = await teamOptions(supabase);
  return (
    <>
      <PageHeader title="Nova vijest" back={{ href: "/admin/novosti", label: "Novosti" }} />
      <NewsForm values={{}} teams={teams} />
    </>
  );
}
