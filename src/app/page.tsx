import Image from "next/image";
import { site } from "@/lib/site";

/** Privremena početna stranica (faza 0). Prava početna dolazi u fazi 3. */
export default function Home() {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-green-950 px-6 py-24 text-center text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--color-green-800),transparent_60%)]"
      />
      <div className="relative flex flex-col items-center gap-8">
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
        <h1 className="font-display text-6xl leading-none font-extrabold uppercase sm:text-8xl">
          {site.name}
        </h1>
        <p className="max-w-md text-lg text-green-100">Nova službena stranica kluba je u izradi.</p>
        <span className="rounded-full bg-orange-500 px-6 py-3 font-display text-lg font-bold tracking-wider text-green-950 uppercase">
          Uskoro
        </span>
      </div>
    </main>
  );
}
