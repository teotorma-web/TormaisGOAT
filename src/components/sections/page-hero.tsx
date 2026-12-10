import type { CSSProperties, ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { CourtLines } from "./court-lines";

type Props = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
};

/** Tamni naslovni blok na vrhu podstranica (ispod prozirnog headera). */
export function PageHero({ eyebrow, title, description, children }: Props) {
  return (
    <section className="relative overflow-hidden bg-green-950 pt-36 pb-16 text-white sm:pt-44 sm:pb-24">
      <div aria-hidden="true" className="hero-drift absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--color-green-800),transparent_60%)]" />
        <CourtLines />
      </div>
      <Container className="relative">
        {eyebrow && (
          <p className="enter mb-4 font-display text-sm font-bold tracking-[0.3em] text-yellow-400 uppercase">
            {eyebrow}
          </p>
        )}
        <h1
          style={{ "--enter-delay": "80ms" } as CSSProperties}
          className="enter max-w-4xl font-display text-5xl leading-[0.9] font-extrabold text-balance uppercase sm:text-7xl lg:text-8xl"
        >
          {title}
        </h1>
        {description && (
          <p
            style={{ "--enter-delay": "180ms" } as CSSProperties}
            className="enter mt-6 max-w-2xl text-lg leading-relaxed text-green-100"
          >
            {description}
          </p>
        )}
        {children}
      </Container>
    </section>
  );
}
