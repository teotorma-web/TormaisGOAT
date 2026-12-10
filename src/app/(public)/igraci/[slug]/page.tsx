import { Suspense } from "react";
import { DetailSkeleton } from "@/components/sections/detail-skeleton";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/sections/page-hero";
import { Badge, DemoBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { slugParams } from "@/lib/data/static-params";
import { getAdultPlayerSlugs, getPlayerProfile } from "@/lib/data/teams";
import { mediaUrl } from "@/lib/supabase/env";

export async function generateStaticParams() {
  return slugParams(await getAdultPlayerSlugs());
}

function fullName(p: { first_name: string | null; last_name: string | null }) {
  return `${p.first_name ?? ""} ${p.last_name ?? ""}`.trim();
}

export async function generateMetadata({ params }: PageProps<"/igraci/[slug]">): Promise<Metadata> {
  const player = await getPlayerProfile((await params).slug);
  if (!player) return {};
  return {
    title: fullName(player),
    description: `Profil igrača: ${fullName(player)}${player.position ? `, ${player.position}` : ""}.`,
    alternates: { canonical: `/igraci/${player.slug}` },
  };
}

async function Content({ params }: Pick<PageProps<"/igraci/[slug]">, "params">) {
  const player = await getPlayerProfile((await params).slug);
  if (!player) notFound();

  const name = fullName(player);
  const photo = mediaUrl(player.photo_path);
  const main = player.memberships[0];

  const facts = [
    { label: "Pozicija", value: player.position },
    { label: "Visina", value: player.height_cm ? `${player.height_cm} cm` : null },
    { label: "Broj", value: main?.jersey_number ?? null },
    { label: "Momčad", value: main?.team.name },
  ].filter((f) => f.value !== null && f.value !== undefined);

  return (
    <>
      <PageHero eyebrow={main?.team.name ?? "Igrač"} title={name}>
        <div className="mt-6 flex flex-wrap gap-2">
          {main?.is_captain && <Badge variant="dark">Kapetan</Badge>}
          {player.is_demo && <DemoBadge />}
        </div>
      </PageHero>
      <section className="bg-neutral-50 py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,22rem)_1fr]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-green-900">
            {photo ? (
              <Image
                src={photo}
                alt={`${name}, fotografija`}
                fill
                sizes="(min-width: 1024px) 22rem, 100vw"
                className="object-cover object-top"
                priority
              />
            ) : (
              <div
                aria-hidden="true"
                className="grid size-full place-items-center bg-[radial-gradient(circle_at_50%_30%,var(--color-green-700),var(--color-green-950)_75%)] font-display text-9xl font-extrabold text-white/15"
              >
                {main?.jersey_number ?? ""}
              </div>
            )}
          </div>
          <div>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {facts.map((f) => (
                <div
                  key={f.label}
                  className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm"
                >
                  <dt className="text-xs font-semibold tracking-widest text-neutral-600 uppercase">
                    {f.label}
                  </dt>
                  <dd className="mt-1 font-display text-2xl font-bold text-green-950 uppercase">
                    {f.value}
                  </dd>
                </div>
              ))}
            </dl>
            {player.bio && (
              <div className="mt-8 max-w-2xl text-lg leading-relaxed whitespace-pre-line text-neutral-800">
                {player.bio}
              </div>
            )}
            {main && (
              <ButtonLink href={`/momcadi/${main.team.slug}`} variant="outline" className="mt-10">
                <ArrowLeft aria-hidden="true" className="size-4" />
                {main.team.name}
              </ButtonLink>
            )}
          </div>
        </Container>
      </section>
    </>
  );
}

/** Parametar adrese čita se unutar Suspensea, pa je prijelaz na stranicu trenutan. */
export default function Page({ params }: PageProps<"/igraci/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}
