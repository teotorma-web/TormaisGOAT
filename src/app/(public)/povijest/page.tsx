import type { Metadata } from "next";
import { ComingSoon } from "@/components/sections/coming-soon";

export const metadata: Metadata = {
  title: "Povijest kluba",
  description: "Povijest KK Koprivnica od osnutka 1973. godine.",
};

export default function Page() {
  return (
    <ComingSoon
      title="Povijest kluba"
      description="Povijest KK Koprivnica od osnutka 1973. godine."
    />
  );
}
