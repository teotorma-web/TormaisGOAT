"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * Broj se odbroji od nule kad dođe u vidno polje. HTML od početka sadrži
 * konačnu vrijednost (radi i bez JS-a, tražilice je vide), čitač ekrana čita
 * samo nju, a animira se zasebna, skrivena kopija.
 */
export function CountUp({ value, prefix = "" }: { value: number; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const final = `${prefix}${value}`;

  useEffect(() => {
    const el = ref.current;
    if (!el || value === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Već vidljivo pri učitavanju: ne mijenjamo broj ispred očiju.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;

    const counter = { n: 0 };
    el.textContent = `${prefix}0`;
    let tween: gsap.core.Tween | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        tween = gsap.to(counter, {
          n: value,
          duration: Math.min(1.6, 0.6 + Math.abs(value) / 60),
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = `${prefix}${Math.round(counter.n)}`;
          },
        });
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      tween?.kill();
      el.textContent = `${prefix}${value}`;
    };
  }, [value, prefix]);

  return (
    <>
      <span className="sr-only">{final}</span>
      <span ref={ref} aria-hidden="true">
        {final}
      </span>
    </>
  );
}
