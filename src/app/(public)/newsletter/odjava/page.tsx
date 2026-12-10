import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/sections/page-hero";
import { TokenAction } from "@/components/forms/token-action";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Odjava s newslettera",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="Newsletter"
        title="Odjava s newslettera"
        description="Kliknite gumb i više vam nećemo slati newsletter. Prijaviti se možete ponovno kad god želite."
      />
      <section className="bg-neutral-50 py-16 sm:py-20">
        <Container className="max-w-2xl">
          <div className="rounded-3xl bg-white p-8 shadow-sm sm:p-10">
            <Suspense fallback={<div className="h-12" />}>
              <TokenAction kind="odjava" label="Odjavi me" />
            </Suspense>
          </div>
        </Container>
      </section>
    </>
  );
}
