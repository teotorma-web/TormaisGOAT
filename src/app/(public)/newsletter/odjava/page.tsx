import type { Metadata } from "next";
import { Suspense } from "react";
import { TokenAction } from "@/components/forms/token-action";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Odjava s newslettera",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <section className="bg-neutral-50 py-20 sm:py-28">
      <Container className="max-w-2xl">
        <div className="rounded-3xl bg-white p-8 shadow-sm sm:p-12">
          <h1 className="font-display text-4xl font-extrabold text-green-900 uppercase sm:text-5xl">
            Odjava s newslettera
          </h1>
          <p className="mt-4 text-lg text-neutral-700">
            Kliknite gumb i više vam nećemo slati newsletter. Prijaviti se možete ponovno kad god
            želite.
          </p>
          <div className="mt-8">
            <Suspense fallback={<div className="h-12" />}>
              <TokenAction kind="odjava" label="Odjavi me" />
            </Suspense>
          </div>
        </div>
      </Container>
    </section>
  );
}
