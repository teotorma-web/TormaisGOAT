import { Building2, Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ContactForm } from "@/components/forms/contact-form";
import { PageHero } from "@/components/sections/page-hero";
import { Container } from "@/components/ui/container";
import { getSiteSettings } from "@/lib/data/content";

export const metadata: Metadata = {
  title: "Kontakt",
  description: "Kontakt podaci KK Koprivnica.",
  alternates: { canonical: "/kontakt" },
};

function Item({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-4 rounded-2xl border border-neutral-100 bg-white p-6 shadow-sm">
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-green-50 text-green-700">
        {icon}
      </span>
      <div>
        <dt className="text-xs font-semibold tracking-widest text-neutral-600 uppercase">
          {label}
        </dt>
        <dd className="mt-1 text-lg font-semibold break-words text-green-950">{children}</dd>
      </div>
    </div>
  );
}

/*
 * Kontakt podaci dolaze isključivo iz postavki kluba (admin). Dok ih klub ne
 * unese, ne prikazujemo nikakve izmišljene adrese ni brojeve.
 */
export default async function Page() {
  const s = await getSiteSettings();
  const hasAny = !!(s?.address || s?.email || s?.phone || s?.home_venue);

  return (
    <>
      <PageHero
        eyebrow="KK Koprivnica"
        title="Kontakt"
        description="Pitanja o upisu u školu košarke, suradnji ili utakmicama – javite nam se."
      />
      <section className="bg-neutral-50 py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-4xl font-extrabold text-green-900 uppercase">
              Podaci kluba
            </h2>
            {hasAny ? (
              <dl className="mt-6 grid gap-4">
                {s?.address && (
                  <Item icon={<MapPin aria-hidden="true" className="size-5" />} label="Adresa">
                    <span className="whitespace-pre-line">{s.address}</span>
                  </Item>
                )}
                {s?.home_venue && (
                  <Item icon={<Building2 aria-hidden="true" className="size-5" />} label="Dvorana">
                    {s.home_venue}
                  </Item>
                )}
                {s?.email && (
                  <Item icon={<Mail aria-hidden="true" className="size-5" />} label="E-pošta">
                    <a
                      href={`mailto:${s.email}`}
                      className="text-green-700 underline underline-offset-4"
                    >
                      {s.email}
                    </a>
                  </Item>
                )}
                {s?.phone && (
                  <Item icon={<Phone aria-hidden="true" className="size-5" />} label="Telefon">
                    <a
                      href={`tel:${s.phone.replace(/[^\d+]/g, "")}`}
                      className="text-green-700 underline underline-offset-4"
                    >
                      {s.phone}
                    </a>
                  </Item>
                )}
              </dl>
            ) : (
              <p className="mt-6 max-w-md rounded-2xl border border-dashed border-neutral-300 bg-white p-6 text-neutral-700">
                Kontakt podaci kluba bit će objavljeni uskoro.
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-green-950 p-8 text-white sm:p-10">
            <h2 className="font-display text-4xl font-extrabold uppercase">Pošaljite poruku</h2>
            <p className="mt-4 text-green-100">
              Poruka stiže djelatnicima kluba. Podatke koristimo samo za odgovor na vaš upit.
            </p>
            <ContactForm />
          </div>
        </Container>
      </section>
    </>
  );
}
