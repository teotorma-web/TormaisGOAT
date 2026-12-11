import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageHero } from "@/components/sections/page-hero";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { getSiteSettings } from "@/lib/data/content";

export const metadata: Metadata = {
  title: "Pravila privatnosti",
  description: "Kako KK Koprivnica prikuplja, koristi i štiti osobne podatke na ovoj stranici.",
  alternates: { canonical: "/privatnost" },
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl font-extrabold text-green-900 uppercase sm:text-3xl">
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-lg leading-relaxed text-neutral-800">{children}</div>
    </section>
  );
}

/*
 * Tekst opisuje samo ono što stranica stvarno radi. Pravne podatke kluba
 * (puni naziv udruge, OIB, adresu) mora potvrditi klub – zato oznaka NACRT.
 */
export default async function Page() {
  const s = await getSiteSettings();
  const contact = s?.email;

  return (
    <>
      <PageHero
        eyebrow="KK Koprivnica"
        title="Pravila privatnosti"
        description="Koje podatke prikupljamo, zašto i koja su vaša prava."
      />
      <section className="bg-white py-16 sm:py-20">
        <Container className="max-w-3xl">
          <p className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-orange-300 bg-orange-50 p-4 text-orange-800">
            <Badge variant="orange">Nacrt</Badge>
            Tekst čeka pregled kluba. Puni naziv udruge, OIB i adresa voditelja obrade bit će
            dopunjeni.
          </p>

          <Section title="Tko obrađuje podatke">
            <p>
              Voditelj obrade je Košarkaški klub Koprivnica
              {s?.address ? `, ${s.address.replace(/\n/g, ", ")}` : ""}.{" "}
              {contact ? (
                <>
                  Za sva pitanja o osobnim podacima pišite na{" "}
                  <a href={`mailto:${contact}`} className="text-green-700 underline">
                    {contact}
                  </a>
                  .
                </>
              ) : (
                "Kontakt adresa za pitanja o osobnim podacima bit će objavljena na stranici Kontakt."
              )}
            </p>
          </Section>

          <Section title="Kontakt obrazac">
            <p>
              Kad nam pošaljete poruku, spremamo ime, e-mail adresu, temu i tekst poruke. Koristimo
              ih isključivo za odgovor na vaš upit (pravna osnova: vaša privola i poduzimanje radnji
              na vaš zahtjev). Poruke vide samo ovlašteni djelatnici kluba, a riješene poruke
              brišemo najkasnije nakon 12 mjeseci.
            </p>
          </Section>

          <Section title="Upis u školu košarke">
            <p>
              Za upit o upisu spremamo ime i prezime roditelja ili skrbnika, e-mail adresu, telefon
              (ako ga upišete), dobnu skupinu djeteta i vašu napomenu. Ime i druge podatke o djetetu
              ovim obrascem ne prikupljamo. Podatke koristimo isključivo za dogovor oko upisa i
              probnog treninga (pravna osnova: vaša privola i poduzimanje radnji na vaš zahtjev),
              vide ih samo ovlašteni djelatnici kluba, a riješene upite brišemo najkasnije nakon 12
              mjeseci.
            </p>
          </Section>

          <Section title="Newsletter">
            <p>
              Za newsletter spremamo samo e-mail adresu i vrijeme prijave, potvrde ili odjave.
              Prijava vrijedi tek kad je potvrdite klikom na poveznicu u e-poruci (dvostruka
              potvrda), a nepotvrđene prijave brišemo nakon 7 dana. Odjaviti se možete u svakom
              trenutku poveznicom u svakoj poruci.
            </p>
          </Section>

          <Section title="Fotografije i maloljetnici">
            <p>
              Fotografije maloljetnih igrača objavljujemo samo uz pisanu privolu roditelja ili
              skrbnika. Na javnim stranicama maloljetni igrači prikazani su samo imenom i inicijalom
              prezimena, bez datuma rođenja. Privola se može povući u bilo kojem trenutku – tada
              fotografiju uklanjamo sa stranice.
            </p>
            <p>
              Ako se nalazite na fotografiji i želite da je uklonimo, javite nam se i učinit ćemo to
              bez odgađanja.
            </p>
          </Section>

          <Section title="Kolačići i praćenje">
            <p>
              Stranica posjetiteljima ne postavlja kolačiće za praćenje ni oglašavanje. Kolačić za
              prijavu koriste samo djelatnici kluba u administraciji stranice.
            </p>
            <p>
              Za ukupnu statistiku posjeta (koliko je posjeta bilo i koje su stranice najčitanije)
              koristimo Vercel Web Analytics. Ta usluga ne koristi kolačiće i ne prati vas između
              stranica ni dana: posjeti se broje skraćenim, dnevno promjenjivim zapisom, a klub vidi
              samo zbirne brojke (stranica, zemlja, vrsta uređaja i preglednika). Podatke koristimo
              za poboljšanje stranice i izvještaje sponzorima.
            </p>
          </Section>

          <Section title="Tko još ima pristup podacima">
            <p>
              Podaci se čuvaju kod pružatelja usluga s kojima klub ima ugovor o obradi: Supabase
              (baza podataka i pohrana datoteka, poslužitelji u EU – Frankfurt), Vercel (smještaj
              stranice i statistika posjeta) i Resend (slanje e-pošte). Podatke ne prodajemo i ne
              dijelimo u marketinške svrhe.
            </p>
          </Section>

          <Section title="Vaša prava">
            <p>
              Imate pravo na pristup svojim podacima, ispravak, brisanje, ograničenje obrade,
              prenosivost te povlačenje privole u svakom trenutku. Pritužbu možete podnijeti
              Agenciji za zaštitu osobnih podataka (azop.hr).
            </p>
          </Section>
        </Container>
      </section>
    </>
  );
}
