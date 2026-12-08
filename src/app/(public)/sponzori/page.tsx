import type { Metadata } from "next";
import { ComingSoon } from "@/components/sections/coming-soon";

export const metadata: Metadata = {
  title: "Sponzori",
  description: "Partneri i sponzori kluba.",
};

export default function Page() {
  return <ComingSoon title="Sponzori" description="Partneri i sponzori kluba." />;
}
