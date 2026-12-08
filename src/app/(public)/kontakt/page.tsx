import type { Metadata } from "next";
import { ComingSoon } from "@/components/sections/coming-soon";

export const metadata: Metadata = {
  title: "Kontakt",
  description: "Kontakt podaci kluba.",
};

export default function Page() {
  return <ComingSoon title="Kontakt" description="Kontakt podaci kluba." />;
}
