import type { Metadata } from "next";
import { ComingSoon } from "@/components/sections/coming-soon";

export const metadata: Metadata = {
  title: "Galerije",
  description: "Fotografije s utakmica i klupskih događanja.",
};

export default function Page() {
  return <ComingSoon title="Galerije" description="Fotografije s utakmica i klupskih događanja." />;
}
