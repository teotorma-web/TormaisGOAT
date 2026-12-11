import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import { ADMINS, requirePageRole } from "@/lib/auth";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Podaci kluba" };

export default async function Page() {
  const { supabase } = await requirePageRole(ADMINS);
  const { data } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();

  const social =
    data?.social_links && typeof data.social_links === "object" && !Array.isArray(data.social_links)
      ? Object.fromEntries(
          Object.entries(data.social_links).filter(
            (e): e is [string, string] => typeof e[1] === "string",
          ),
        )
      : {};

  return (
    <>
      <PageHeader
        title="Podaci kluba"
        description="Službeni podaci kluba. Upisujte samo točne podatke – prikazuju se javno."
      />
      <SettingsForm
        values={{
          club_name: data?.club_name ?? "KK Koprivnica",
          founded_year: data?.founded_year ?? null,
          address: data?.address ?? null,
          email: data?.email ?? null,
          phone: data?.phone ?? null,
          home_venue: data?.home_venue ?? null,
          enrollment_info: data?.enrollment_info ?? null,
          social,
        }}
      />
    </>
  );
}
