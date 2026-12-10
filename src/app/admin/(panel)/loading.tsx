/** Prikazuje se dok se učitava admin stranica (čita sesiju i bazu pri svakom zahtjevu). */
export default function Loading() {
  return (
    <div aria-busy="true" className="animate-pulse motion-reduce:animate-none">
      <span className="sr-only">Učitavanje…</span>
      <div className="h-10 w-64 rounded-lg bg-neutral-200" />
      <div className="mt-3 h-4 w-96 max-w-full rounded bg-neutral-200" />
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="h-28 rounded-2xl bg-neutral-200" />
        ))}
      </div>
      <div className="mt-6 h-64 rounded-2xl bg-neutral-200" />
    </div>
  );
}
