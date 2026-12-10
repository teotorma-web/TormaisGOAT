import type { Metadata } from "next";
import { LookupPage } from "../sifrarnici/lookup-page";

export const metadata: Metadata = { title: "Sponzori" };

export default function Page() {
  return <LookupPage kind="sponzori" back={false} />;
}
