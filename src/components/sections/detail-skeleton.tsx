import { Container } from "@/components/ui/container";
import { CourtLines } from "./court-lines";

/**
 * Kostur stranice s detaljima (momčad, igrač, članak, galerija) dok se sadržaj
 * učitava. Oblikom prati PageHero + svijetlu sekciju da nema skakanja sadržaja.
 */
export function DetailSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Učitavanje…</span>
      <section className="relative overflow-hidden bg-green-950 pt-36 pb-16 sm:pt-44 sm:pb-24">
        <CourtLines />
        <Container className="relative flex animate-pulse flex-col gap-5 motion-reduce:animate-none">
          <div className="h-4 w-32 rounded bg-white/15" />
          <div className="h-14 w-3/4 max-w-2xl rounded-lg bg-white/15 sm:h-20" />
          <div className="h-5 w-1/2 max-w-xl rounded bg-white/10" />
        </Container>
      </section>
      <section className="bg-neutral-50 py-16 sm:py-20">
        <Container className="grid animate-pulse gap-4 motion-reduce:animate-none sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="h-48 rounded-2xl bg-neutral-100" />
          ))}
        </Container>
      </section>
    </div>
  );
}
