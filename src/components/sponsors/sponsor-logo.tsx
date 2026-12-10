import Image from "next/image";
import { DemoBadge } from "@/components/ui/badge";
import type { Sponsor } from "@/lib/data/content";
import { mediaUrl } from "@/lib/supabase/env";
import { cn } from "@/lib/utils/cn";

/** Logotip sponzora (ili naziv dok logotip nije učitan), s poveznicom ako postoji. */
export function SponsorLogo({ sponsor, large = false }: { sponsor: Sponsor; large?: boolean }) {
  const logo = mediaUrl(sponsor.logo_path);
  const inner = (
    <>
      {logo ? (
        <Image
          src={logo}
          alt={sponsor.name}
          width={large ? 280 : 180}
          height={large ? 120 : 80}
          className="max-h-full w-auto object-contain grayscale transition group-hover:grayscale-0 motion-reduce:transition-none"
        />
      ) : (
        <span
          className={cn(
            "text-center font-display leading-tight font-extrabold text-green-900 uppercase",
            large ? "text-3xl" : "text-xl",
          )}
        >
          {sponsor.name}
        </span>
      )}
      {sponsor.is_demo && <DemoBadge className="absolute top-2 right-2" />}
    </>
  );
  const box = cn(
    "group relative flex items-center justify-center rounded-2xl border border-neutral-100 bg-white p-6 shadow-sm",
    large ? "h-40 sm:h-48" : "h-28",
  );

  return sponsor.website_url ? (
    <a
      href={sponsor.website_url}
      target="_blank"
      rel="noopener noreferrer sponsored"
      className={cn(box, "transition-shadow hover:shadow-lg")}
    >
      {inner}
      <span className="sr-only"> – web stranica sponzora (otvara se u novom prozoru)</span>
    </a>
  ) : (
    <div className={box}>{inner}</div>
  );
}
