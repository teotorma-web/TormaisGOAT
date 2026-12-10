"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

type Props = {
  children: ReactNode;
  className?: string;
  /** Pomak odozdo u pikselima. */
  y?: number;
  delay?: number;
  /** Ako je zadano, animira svako izravno dijete redom s ovim razmakom (s). */
  stagger?: number;
};

/** Pojavljivanje sadržaja pri skrolanju. Bez animacije uz prefers-reduced-motion. */
export function Reveal({ children, className, y = 32, delay = 0, stagger }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      // Sadržaj koji je već vidljiv pri učitavanju ne skrivamo (inače bi
      // trepnuo: vidljiv iz HTML-a → sakriven → animiran).
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(stagger ? el.children : el, {
          autoAlpha: 0,
          y,
          duration: 0.9,
          ease: "power3.out",
          delay,
          stagger: stagger ?? 0,
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
