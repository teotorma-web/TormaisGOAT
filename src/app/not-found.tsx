import Image from "next/image";
import { CourtLines } from "@/components/sections/court-lines";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-green-950 px-6 py-24 text-center text-white">
      <CourtLines />
      <div className="relative flex flex-col items-center gap-6">
        <Image src="/brand/kk-koprivnica-logo.png" alt="" width={96} height={110} />
        <p className="font-display text-8xl leading-none font-extrabold text-orange-500">404</p>
        <h1 className="font-display text-4xl font-extrabold uppercase">Stranica nije pronađena</h1>
        <p className="max-w-md text-green-100">
          Lopta je otišla u aut. Stranica koju tražite ne postoji ili je premještena.
        </p>
        <ButtonLink href="/" size="lg">
          Na početnu
        </ButtonLink>
      </div>
    </main>
  );
}
