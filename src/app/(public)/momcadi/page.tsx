import type { Metadata } from "next";
import { ComingSoon } from "@/components/sections/coming-soon";

export const metadata: Metadata = {
  title: "Momčadi",
  description: "Seniorska momčad i mlađe kategorije kluba.",
};

export default function Page() {
  return <ComingSoon title="Momčadi" description="Seniorska momčad i mlađe kategorije kluba." />;
}
