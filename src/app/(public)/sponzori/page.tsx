import type { Metadata } from "next";
import { PageHero } from "@/components/sections/page-hero";
import { SponsorLogo } from "@/components/sponsors/sponsor-logo";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { getSponsors, tierLabels, type Sponsor } from "@/lib/data/content";

export const metadata: Metadata = {
  title: "Sponzori",
  description: "Sponzori i partneri koji podržavaju KK Koprivnica.",
  alternates: { canonical: "/sponzori" },
};

export default async function Page() {
  const sponsors = await getSponsors();
  const groups = (Object.keys(tierLabels) as Sponsor["tier"][])
    .map((tier) => ({ tier, items: sponsors.filter((s) => s.tier === tier) }))
    .filter((g) => g.items.length > 0);

  return (
    <>
      <PageHero
        eyebrow="Partneri kluba"
        title="Sponzori"
        description="Hvala svima koji podržavaju košarku u Koprivnici."
      />
      <section className="bg-neutral-50 py-16 sm:py-20">
        <Container className="flex flex-col gap-16">
          {groups.length ? (
            groups.map(({ tier, items }) => (
              <section key={tier} aria-labelledby={`razina-${tier}`}>
                <h2
                  id={`razina-${tier}`}
                  className="font-display text-sm font-bold tracking-[0.3em] text-orange-700 uppercase"
                >
                  {tierLabels[tier]}
                </h2>
                <ul
                  className={
                    tier === "generalni"
                      ? "mt-6 grid gap-6 md:grid-cols-2"
                      : "mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
                  }
                >
                  {items.map((s) => (
                    <li key={s.id}>
                      <SponsorLogo sponsor={s} large={tier === "generalni"} />
                      {s.description && tier === "generalni" && (
                        <p className="mt-3 text-neutral-700">{s.description}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))
          ) : (
            <EmptyState title="Popis sponzora uskoro" />
          )}

          <div className="flex flex-col items-start gap-5 rounded-2xl bg-green-950 p-8 text-white sm:p-12">
            <h2 className="font-display text-4xl font-extrabold uppercase">
              Postanite naš partner
            </h2>
            <p className="max-w-xl text-lg text-green-100">
              Želite podržati klub i mlade košarkaše? Javite nam se i dogovorit ćemo suradnju.
            </p>
            <ButtonLink href="/kontakt">Kontaktirajte nas</ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
