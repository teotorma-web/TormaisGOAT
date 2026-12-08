import Image from "next/image";
import { Reveal } from "@/components/motion/reveal";
import { CourtLines } from "@/components/sections/court-lines";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { site } from "@/lib/site";

/** Privremena početna stranica. Prava početna (hero, utakmice, novosti…) dolazi u fazi 3. */
export default function Home() {
  return (
    <section className="relative flex min-h-dvh items-center overflow-hidden bg-green-950 pt-28 pb-20 text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--color-green-800),transparent_65%)]"
      />
      <CourtLines />
      <Container className="relative">
        <Reveal stagger={0.12} className="flex flex-col items-center gap-7 text-center">
          <Image
            src="/brand/kk-koprivnica-logo.png"
            alt="Grb KK Koprivnica"
            width={180}
            height={206}
            priority
          />
          <p className="font-display text-lg font-semibold tracking-[0.3em] text-yellow-400 uppercase">
            Od {site.foundedYear}.
          </p>
          <h1 className="font-display text-6xl leading-none font-extrabold uppercase sm:text-8xl lg:text-9xl">
            {site.name}
          </h1>
          <p className="max-w-md text-lg text-green-100">
            Nova službena stranica kluba je u izradi.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <ButtonLink href="/utakmice" size="lg">
              Utakmice
            </ButtonLink>
            <ButtonLink href="/novosti" size="lg" variant="outlineLight">
              Novosti
            </ButtonLink>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
