import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import { teamOptions } from "@/lib/admin/options";
import { can, EDITORS, requirePageRole, STAFF } from "@/lib/auth";
import { GalleryForm } from "../gallery-form";

export const metadata: Metadata = { title: "Nova galerija" };

export default async function Page() {
  const { user, supabase } = await requirePageRole(STAFF);
  const teams = await teamOptions(supabase);
  return (
    <>
      <PageHeader
        title="Nova galerija"
        back={{ href: "/admin/galerije", label: "Galerije" }}
        description="Najprije napravite galeriju, zatim na sljedećoj stranici dodajte fotografije."
      />
      <GalleryForm values={{}} teams={teams} canPublish={can(user, EDITORS)} />
    </>
  );
}
