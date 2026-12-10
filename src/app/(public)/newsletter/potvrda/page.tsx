import type { Metadata } from "next";
import { Suspense } from "react";
import { TokenAction } from "@/components/forms/token-action";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Potvrda prijave",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <section className="bg-neutral-50 py-20 sm:py-28">
      <Container className="max-w-2xl">
        <div className="rounded-3xl bg-white p-8 shadow-sm sm:p-12">
          <h1 className="font-display text-4xl font-extrabold text-green-900 uppercase sm:text-5xl">
            Potvrda prijave
          </h1>
          <p className="mt-4 text-lg text-neutral-700">
            Još samo jedan klik i primat ćete vijesti i rasporede utakmica KK Koprivnica.
          </p>
          <div className="mt-8">
            <Suspense fallback={<div className="h-12" />}>
              <TokenAction kind="potvrda" label="Potvrđujem prijavu" />
            </Suspense>
          </div>
        </div>
      </Container>
    </section>
  );
}
