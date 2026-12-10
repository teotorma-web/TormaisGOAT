import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import { EDITORS, requirePageRole } from "@/lib/auth";
import { PlayerForm } from "../player-form";

export const metadata: Metadata = { title: "Novi igrač" };

export default async function Page() {
  await requirePageRole(EDITORS);
  return (
    <>
      <PageHeader
        title="Novi igrač"
        back={{ href: "/admin/igraci", label: "Igrači" }}
        description="Novi igrač je zadano označen kao maloljetan i skriven dok ne provjerite podatke."
      />
      <PlayerForm values={{}} />
    </>
  );
}
