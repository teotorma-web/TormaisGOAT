import { Download } from "lucide-react";

/** Pregled i preuzimanje slike utakmice za društvene mreže. */
export function SocialImage({
  id,
  finished,
  updatedAt,
}: {
  id: string;
  finished: boolean;
  updatedAt: string;
}) {
  // Verzija u adresi osvježava pregled nakon spremanja promjena.
  const src = `/admin/utakmice/${id}/slika?v=${encodeURIComponent(updatedAt)}`;
  return (
    <section
      aria-labelledby="slika-mreze"
      className="mt-8 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6"
    >
      <h2 id="slika-mreze" className="text-lg font-bold text-green-950">
        Slika za društvene mreže
      </h2>
      <p className="mt-1 text-sm text-neutral-600">
        {finished
          ? "Slika rezultata spremna za Instagram i Facebook (1080 × 1350). Nastaje automatski iz podataka o utakmici."
          : "Dok utakmica nije završena, ovo je slika najave. Kad upišete rezultat, ovdje će biti slika rezultata."}
      </p>
      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end">
        {/* eslint-disable-next-line @next/next/no-img-element -- slika se generira po zahtjevu, bez optimizacije */}
        <img
          src={src}
          alt={finished ? "Pregled slike rezultata" : "Pregled slike najave"}
          width={270}
          height={338}
          loading="lazy"
          className="rounded-xl border border-neutral-200 bg-green-950"
        />
        <a
          href={`${src}&preuzmi=1`}
          download
          className="inline-flex h-11 items-center gap-2 self-start rounded-full bg-green-700 px-5 font-display text-sm font-bold tracking-wider text-white uppercase hover:bg-green-800 sm:self-end"
        >
          <Download aria-hidden="true" className="size-4" />
          Preuzmi sliku
        </a>
      </div>
    </section>
  );
}
