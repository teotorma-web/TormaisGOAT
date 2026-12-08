import { ArrowLeft } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHero } from "./page-hero";

/** Privremeni sadržaj podstranice dok se ne izradi u fazi 3. */
export function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <>
      <PageHero eyebrow="KK Koprivnica" title={title} description={description} />
      <section className="bg-neutral-50 py-20">
        <Container className="flex flex-col items-start gap-6">
          <p className="max-w-xl text-lg text-neutral-700">
            Ova stranica je u izradi. Sadržaj će objavljivati djelatnici kluba čim stranica bude
            spremna.
          </p>
          <ButtonLink href="/" variant="outline">
            <ArrowLeft aria-hidden="true" className="size-4" />
            Natrag na početnu
          </ButtonLink>
        </Container>
      </section>
    </>
  );
}
