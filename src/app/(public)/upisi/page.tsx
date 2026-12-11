import { CalendarClock, MessageSquare, Shirt } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { EnrollmentForm } from "@/components/forms/enrollment-form";
import { PageHero } from "@/components/sections/page-hero";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getSiteSettings } from "@/lib/data/content";

export const metadata: Metadata = {
  title: "Upiši dijete u školu košarke",
  description:
    "Upis djece u školu košarke KK Koprivnica – pošaljite upit i dogovorite probni trening.",
  alternates: { canonical: "/upisi" },
};

const steps = [
  {
    icon: MessageSquare,
    title: "Pošaljite upit",
    text: "Ispunite kratki obrazac – dovoljni su vaše ime, kontakt i dob djeteta.",
  },
  {
    icon: CalendarClock,
    title: "Dogovorimo termin",
    text: "Javit ćemo vam se e-poštom ili telefonom s terminom probnog treninga za odgovarajuću dobnu skupinu.",
  },
  {
    icon: Shirt,
    title: "Dođite na trening",
    text: "Dijete dolazi u sportskoj opremi i tenisicama za dvoranu. Ostalo dogovaramo s trenerom na licu mjesta.",
  },
];

/*
 * Termini, lokacija i cijena upisa dolaze isključivo iz postavki kluba
 * (admin → Postavke). Dok ih klub ne unese, ne prikazujemo izmišljene podatke.
 */
export default async function Page() {
  const s = await getSiteSettings();
  const info = s?.enrollment_info?.trim();

  return (
    <>
      <PageHero
        eyebrow="Škola košarke"
        title="Upiši dijete"
        description="Košarka uči djecu timskom radu, disciplini i zdravom kretanju. Pošaljite upit i dogovorite probni trening."
      />

      <section className="bg-neutral-50 py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Kako do upisa" title="Tri jednostavna koraka" />
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((step, i) => (
              <li
                key={step.title}
                className="rounded-2xl border border-neutral-100 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-full bg-green-50 text-green-700">
                    <step.icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="font-display text-4xl font-extrabold text-orange-700">
                    {i + 1}.
                  </span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-extrabold text-green-900 uppercase">
                  {step.title}
                </h3>
                <p className="mt-2 text-neutral-700">{step.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Informacije" title="Termini i dvorana" />
            {info ? (
              <div className="mt-6 rounded-2xl border border-neutral-100 bg-neutral-50 p-6 text-lg whitespace-pre-line text-neutral-800">
                {info}
              </div>
            ) : (
              <p className="mt-6 max-w-md rounded-2xl border border-dashed border-neutral-300 bg-white p-6 text-neutral-700">
                Termini treninga po dobnim skupinama bit će objavljeni uskoro. Do tada nam pošaljite
                upit i javit ćemo vam se s detaljima.
              </p>
            )}
            {s?.home_venue && (
              <p className="mt-4 text-neutral-700">
                <span className="font-semibold text-green-900">Dvorana:</span> {s.home_venue}
              </p>
            )}
            <p className="mt-6 text-neutral-700">
              Pogledajte i naše{" "}
              <Link href="/momcadi" className="text-green-700 underline underline-offset-4">
                momčadi
              </Link>{" "}
              ili nam pišite preko stranice{" "}
              <Link href="/kontakt" className="text-green-700 underline underline-offset-4">
                Kontakt
              </Link>
              .
            </p>
          </div>

          <div
            id="obrazac"
            className="scroll-mt-24 rounded-2xl bg-green-950 p-8 text-white sm:p-10"
          >
            <h2 className="font-display text-4xl font-extrabold uppercase">Upit za upis</h2>
            <p className="mt-4 text-green-100">
              Upit stiže djelatnicima kluba. Podatke koristimo samo za dogovor oko upisa.
            </p>
            <EnrollmentForm />
          </div>
        </Container>
      </section>
    </>
  );
}
