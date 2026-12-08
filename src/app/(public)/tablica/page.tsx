import type { Metadata } from "next";
import { ComingSoon } from "@/components/sections/coming-soon";

export const metadata: Metadata = {
  title: "Tablica",
  description: "Poredak u ligi za tekuću sezonu.",
};

export default function Page() {
  return <ComingSoon title="Tablica" description="Poredak u ligi za tekuću sezonu." />;
}
