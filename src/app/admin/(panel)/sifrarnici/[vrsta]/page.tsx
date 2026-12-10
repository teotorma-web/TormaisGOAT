import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLookupKind } from "@/lib/admin/lookups";
import { LookupPage } from "../lookup-page";

export const metadata: Metadata = { title: "Šifrarnici" };

export default async function Page({ params }: PageProps<"/admin/sifrarnici/[vrsta]">) {
  const { vrsta } = await params;
  if (!isLookupKind(vrsta)) notFound();
  return <LookupPage kind={vrsta} />;
}
