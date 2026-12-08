import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/sections/page-hero";
import { Badge, DemoBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

/** Interni pregled dizajn sustava. Nije u navigaciji i ne indeksira se. */
export const metadata: Metadata = {
  title: "Stilski vodič",
  robots: { index: false, follow: false },
};

const swatches = [
  { token: "green-950", hex: "#0A2219", use: "Tamne pozadine, footer", dark: true },
  { token: "green-900", hex: "#144430", use: "Sekcije, kartice (iz grba)", dark: true },
  { token: "green-700", hex: "#007A3D", use: "Zeleni tekst na bijelom", dark: true },
  { token: "green-500", hex: "#009B4D", use: "Brand zelena (iz grba)", dark: true },
  { token: "green-100", hex: "#E3F4EA", use: "Svijetle pozadine", dark: false },
  { token: "orange-500", hex: "#F18519", use: "CTA (iz grba)", dark: false },
  { token: "orange-700", hex: "#B85A06", use: "Narančasti tekst na bijelom", dark: true },
  { token: "yellow-400", hex: "#EFE508", use: "Akcenti na tamnom (iz grba)", dark: false },
];

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-neutral-100 py-14">
      <h2 className="mb-8 font-display text-sm font-bold tracking-[0.25em] text-orange-700 uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function StyleGuidePage() {
  return (
    <>
      <PageHero
        eyebrow="Interno"
        title="Stilski vodič"
        description="Boje, tipografija i komponente stranice na jednom mjestu."
      />

      <Container className="py-6">
        <Block title="Boje">
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {swatches.map((s) => (
              <li key={s.token} className="overflow-hidden rounded-2xl border border-neutral-100">
                <div
                  className="flex h-24 items-end p-3 font-mono text-sm"
                  style={{ background: s.hex, color: s.dark ? "#fff" : "#0A2219" }}
                >
                  {s.hex}
                </div>
                <div className="p-3">
                  <p className="font-semibold text-green-900">{s.token}</p>
                  <p className="text-sm text-neutral-700">{s.use}</p>
                </div>
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Tipografija">
          <div className="space-y-4">
            <p className="font-display text-7xl leading-none font-extrabold text-green-900 uppercase">
              Naslov H1
            </p>
            <p className="font-display text-5xl leading-none font-extrabold text-green-900 uppercase">
              Naslov sekcije
            </p>
            <p className="font-display text-2xl font-bold text-green-900 uppercase">
              Podnaslov – čćđšž ČĆĐŠŽ
            </p>
            <p className="max-w-2xl text-lg text-neutral-700">
              Osnovni tekst (Inter). Košarkaški klub Koprivnica – hrvatski dijakritički znakovi: č,
              ć, đ, š, ž.
            </p>
          </div>
        </Block>

        <Block title="Gumbi">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Primarni</Button>
            <Button variant="secondary">Sekundarni</Button>
            <Button variant="outline">Obrub</Button>
            <Button variant="ghost">Tekstualni</Button>
            <Button disabled>Onemogućen</Button>
            <ButtonLink href="/" size="sm">
              Mali link
            </ButtonLink>
            <ButtonLink href="/" size="lg">
              Veliki link
            </ButtonLink>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 rounded-2xl bg-green-950 p-6">
            <Button>Primarni</Button>
            <Button variant="outlineLight">Obrub na tamnom</Button>
          </div>
        </Block>

        <Block title="Oznake">
          <div className="flex flex-wrap items-center gap-3">
            <Badge>Seniori</Badge>
            <Badge variant="orange">Uživo</Badge>
            <Badge variant="dark">Domaćin</Badge>
            <Badge variant="outline">Kup</Badge>
            <DemoBadge />
          </div>
        </Block>

        <Block title="Kartice i naslovi sekcija">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <div className="mb-4 flex items-center gap-2">
                <Badge>Novosti</Badge>
                <DemoBadge />
              </div>
              <h3 className="font-display text-2xl font-bold text-green-900 uppercase">
                Primjer kartice
              </h3>
              <p className="mt-2 text-neutral-700">
                Primjerni sadržaj za prikaz izgleda. Nije stvarna vijest kluba.
              </p>
            </Card>
            <Card tone="dark">
              <Badge variant="dark">Tamna kartica</Badge>
              <h3 className="mt-4 font-display text-2xl font-bold uppercase">Na tamnoj pozadini</h3>
              <p className="mt-2 text-green-100">Za sekcije poput rezultata i rasporeda.</p>
            </Card>
          </div>
          <div className="mt-12 grid gap-12 lg:grid-cols-2">
            <SectionHeading
              eyebrow="Sezona"
              title="Naslov sekcije"
              description="Opis sekcije u jednoj ili dvije rečenice."
            />
            <div className="rounded-2xl bg-green-950 p-8">
              <SectionHeading
                tone="dark"
                eyebrow="Sezona"
                title="Na tamnom"
                description="Ista komponenta na tamnoj pozadini."
              />
            </div>
          </div>
        </Block>

        <Block title="Animacija pri skrolanju">
          <Reveal stagger={0.1} className="grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <Card key={n} className="text-center">
                <p className="font-display text-5xl font-extrabold text-green-500">{n}</p>
              </Card>
            ))}
          </Reveal>
        </Block>
      </Container>
    </>
  );
}
