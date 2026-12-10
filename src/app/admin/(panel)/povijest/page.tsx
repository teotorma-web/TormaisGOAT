import type { Metadata } from "next";
import { LookupPage } from "../sifrarnici/lookup-page";

export const metadata: Metadata = { title: "Povijest kluba" };

export default function Page() {
  return <LookupPage kind="povijest" back={false} />;
}
