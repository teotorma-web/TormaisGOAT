import type Lenis from "lenis";

/**
 * Aktivna Lenis instanca (ili null kad je glatko skrolanje isključeno,
 * npr. zbog prefers-reduced-motion). Koristi se za zaustavljanje skrolanja
 * dok je otvoren mobilni izbornik.
 */
let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}

export function getLenis() {
  return instance;
}
