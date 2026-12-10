import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/sections/page-hero";
import { TokenAction } from "@/components/forms/token-action";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Potvrda prijave",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="Newsletter"
        title="Potvrda prijave"
        description="Još samo jedan klik i primat ćete vijesti i rasporede utakmica KK Koprivnica."
      />
      <section className="bg-neutral-50 py-16 sm:py-20">
        <Container className="max-w-2xl">
          <div className="rounded-3xl bg-white p-8 shadow-sm sm:p-10">
            <Suspense fallback={<div className="h-12" />}>
              <TokenAction kind="potvrda" label="Potvrđujem prijavu" />
            </Suspense>
          </div>
        </Container>
      </section>
    </>
  );
}
