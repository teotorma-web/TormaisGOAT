import type { Metadata } from "next";
import { ComingSoon } from "@/components/sections/coming-soon";

export const metadata: Metadata = {
  title: "Pravila privatnosti",
  description: "Kako klub prikuplja i štiti osobne podatke.",
};

export default function Page() {
  return (
    <ComingSoon
      title="Pravila privatnosti"
      description="Kako klub prikuplja i štiti osobne podatke."
    />
  );
}
