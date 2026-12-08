import type { Metadata } from "next";
import { ComingSoon } from "@/components/sections/coming-soon";

export const metadata: Metadata = {
  title: "Novosti",
  description: "Vijesti iz kluba.",
};

export default function Page() {
  return <ComingSoon title="Novosti" description="Vijesti iz kluba." />;
}
