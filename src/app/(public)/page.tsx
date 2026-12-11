import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { MatchCard } from "@/components/matches/match-card";
import { NextMatch } from "@/components/matches/next-match";
import { Reveal } from "@/components/motion/reveal";
import { NewsCard } from "@/components/news/news-card";
import { CourtLines } from "@/components/sections/court-lines";
import { SponsorLogo } from "@/components/sponsors/sponsor-logo";
import { RecordStats } from "@/components/teams/record-stats";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { getNews, getSponsors } from "@/lib/data/content";
import { finished } from "@/lib/data/match-utils";
import { getSeasonMatches } from "@/lib/data/matches";
import { getCurrentSeason, getPrimaryTeam, getTeamRecord } from "@/lib/data/teams";
import { site } from "@/lib/site";

function MoreLink({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 font-display font-bold tracking-wider text-green-700 uppercase underline-offset-4 hover:underline"
    >
      {children}
      <ArrowRight aria-hidden="true" className="size-4" />
    </Link>
  );
}

function Hero() {
  return (
    <section className="relative flex min-h-[88dvh] items-center overflow-hidden bg-green-950 pt-28 pb-20 text-white">
      <div aria-hidden="true" className="hero-drift absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--color-green-800),transparent_65%)]" />
        <CourtLines animated />
      </div>
      <Container className="relative">
        <div className="flex flex-col items-center gap-7 text-center">
          <Image
            src="/brand/kk-koprivnica-logo.png"
            alt="Grb KK Koprivnica"
            width={180}
            height={206}
            priority
            className="enter-rise"
            style={{ "--enter-y": "12px" } as CSSProperties}
          />
          <p
            style={{ "--enter-delay": "120ms" } as CSSProperties}
            className="enter font-display text-lg font-bold tracking-[0.3em] text-yellow-400 uppercase"
          >
            Od {site.foundedYear}.
          </p>
          <h1 className="enter-rise font-display text-6xl leading-none font-extrabold uppercase sm:text-8xl lg:text-9xl">
            {site.name}
          </h1>
          <p
            style={{ "--enter-delay": "320ms" } as CSSProperties}
            className="enter max-w-md text-lg text-green-100"
          >
            Službena stranica Košarkaškog kluba Koprivnica.
          </p>
          <div
            style={{ "--enter-delay": "420ms" } as CSSProperties}
            className="enter flex flex-wrap justify-center gap-3"
          >
            <ButtonLink href="/utakmice" size="lg">
              Utakmice
            </ButtonLink>
            <ButtonLink href="/novosti" size="lg" variant="outlineLight">
              Novosti
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}

async function SeasonSection() {
  const [team, season, matches] = await Promise.all([
    getPrimaryTeam(),
    getCurrentSeason(),
    getSeasonMatches(),
  ]);
  if (!team) return null;
  const record = await getTeamRecord(team.id);
  const results = finished(matches.filter((m) => m.team_id === team.id)).slice(0, 3);

  return (
    <section aria-labelledby="sezona" className="bg-neutral-50 py-20 sm:py-28">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow={season ? `Sezona ${season.name}` : "Sezona"}
            title={<span id="sezona">{team.name}</span>}
          />
          <MoreLink href={`/momcadi/${team.slug}`}>O momčadi</MoreLink>
        </div>
        <div className="mt-10">
          <RecordStats record={record} />
        </div>

        <div className="mt-16 flex flex-wrap items-end justify-between gap-4">
          <h3 className="font-display text-3xl font-extrabold text-green-900 uppercase">
            Zadnji rezultati
          </h3>
          <MoreLink href="/utakmice#rezultati">Svi rezultati</MoreLink>
        </div>
        {results.length ? (
          <Reveal stagger={0.08} className="mt-6 grid gap-4 md:grid-cols-3">
            {results.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </Reveal>
        ) : (
          <EmptyState className="mt-6" title="Još nema odigranih utakmica">
            Rezultati se pojavljuju ovdje čim djelatnici kluba unesu prvu odigranu utakmicu.
          </EmptyState>
        )}
      </Container>
    </section>
  );
}

async function NewsSection() {
  const news = await getNews(3);
  return (
    <section aria-labelledby="novosti" className="py-20 sm:py-28">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Iz kluba" title={<span id="novosti">Novosti</span>} />
          <MoreLink href="/novosti">Sve novosti</MoreLink>
        </div>
        {news.length ? (
          <Reveal stagger={0.08} className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {news.map((n) => (
              <NewsCard key={n.id} item={n} />
            ))}
          </Reveal>
        ) : (
          <EmptyState className="mt-10" title="Još nema objavljenih vijesti" />
        )}
      </Container>
    </section>
  );
}

function EnrollmentCta() {
  return (
    <section
      aria-labelledby="upis"
      className="relative overflow-hidden bg-green-900 py-16 text-white sm:py-20"
    >
      <Container className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <p className="font-display text-sm font-bold tracking-[0.3em] text-yellow-400 uppercase">
            Škola košarke
          </p>
          <h2
            id="upis"
            className="mt-3 font-display text-5xl leading-none font-extrabold uppercase sm:text-6xl"
          >
            Upiši dijete na košarku
          </h2>
          <p className="mt-4 text-lg text-green-100">
            Pošaljite kratki upit i dogovorite probni trening za svoje dijete.
          </p>
        </div>
        <ButtonLink href="/upisi" size="lg">
          Upiši dijete
        </ButtonLink>
      </Container>
    </section>
  );
}

async function SponsorsSection() {
  const sponsors = await getSponsors();
  if (!sponsors.length) return null;
  return (
    <section
      aria-labelledby="sponzori"
      className="border-t border-neutral-100 bg-white py-16 sm:py-20"
    >
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2
            id="sponzori"
            className="font-display text-sm font-bold tracking-[0.3em] text-orange-700 uppercase"
          >
            Hvala našim sponzorima
          </h2>
          <MoreLink href="/sponzori">Svi sponzori</MoreLink>
        </div>
        <Reveal
          stagger={0.05}
          y={16}
          className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5"
        >
          {sponsors.slice(0, 10).map((s) => (
            <SponsorLogo key={s.id} sponsor={s} />
          ))}
        </Reveal>
      </Container>
    </section>
  );
}

/** Strukturirani podaci za tražilice: samo provjerene činjenice (naziv, grb, godina s grba). */
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "SportsOrganization",
  name: site.name,
  alternateName: "Košarkaški klub Koprivnica",
  sport: "Basketball",
  url: site.url,
  logo: `${site.url}/brand/kk-koprivnica-logo.png`,
  foundingDate: String(site.foundedYear),
  address: { "@type": "PostalAddress", addressLocality: "Koprivnica", addressCountry: "HR" },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Hero />
      <NextMatch />
      <SeasonSection />
      <NewsSection />
      <EnrollmentCta />
      <SponsorsSection />
    </>
  );
}
