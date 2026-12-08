import type { Metadata } from "next";
import { ComingSoon } from "@/components/sections/coming-soon";

export const metadata: Metadata = {
  title: "Utakmice i rezultati",
  description: "Raspored utakmica i rezultati svih momčadi.",
};

export default function Page() {
  return (
    <ComingSoon
      title="Utakmice i rezultati"
      description="Raspored utakmica i rezultati svih momčadi."
    />
  );
}
