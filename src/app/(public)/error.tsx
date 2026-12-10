"use client";

import { RotateCcw } from "lucide-react";
import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

/** Prikazuje se ako podaci (npr. baza) privremeno nisu dostupni. */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="bg-green-950 pt-36 pb-24 text-white sm:pt-44">
      <Container className="flex flex-col items-start gap-6">
        <p className="font-display text-sm font-bold tracking-[0.3em] text-yellow-400 uppercase">
          Tehnički time-out
        </p>
        <h1 className="font-display text-5xl leading-none font-extrabold uppercase sm:text-7xl">
          Sadržaj trenutno nije dostupan
        </h1>
        <p className="max-w-xl text-lg text-green-100">
          Došlo je do privremene pogreške pri učitavanju. Pokušajte ponovno za nekoliko trenutaka.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => retry()}>
            <RotateCcw aria-hidden="true" className="size-4" />
            Pokušaj ponovno
          </Button>
          <ButtonLink href="/" variant="outlineLight">
            Početna
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
