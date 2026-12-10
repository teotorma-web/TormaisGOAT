import Image from "next/image";
import Link from "next/link";
import { Badge, DemoBadge } from "@/components/ui/badge";
import type { RosterPlayer } from "@/lib/data/teams";
import { mediaUrl } from "@/lib/supabase/env";

/**
 * Kartica igrača. Za maloljetnike baza već vraća samo inicijal prezimena i
 * fotografiju samo uz privolu; kartica maloljetnika ne vodi na zaseban profil.
 */
export function PlayerCard({ player }: { player: RosterPlayer }) {
  const photo = mediaUrl(player.photo_path);
  const name = `${player.first_name ?? ""} ${player.last_name ?? ""}`.trim();
  const linked = !player.is_minor && player.slug;

  return (
    <article className="card-link group relative overflow-hidden rounded-2xl bg-green-900 text-white">
      <div className="relative aspect-[4/5]">
        {photo ? (
          <Image
            src={photo}
            alt={`${name}, fotografija`}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover object-top"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,var(--color-green-700),var(--color-green-950)_75%)]"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-green-950 via-green-950/30 to-transparent"
        />
        {player.jersey_number !== null && (
          <span
            aria-hidden="true"
            className="absolute top-2 right-4 font-display text-7xl leading-none font-extrabold text-white/15"
          >
            {player.jersey_number}
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-4 sm:p-5">
          <div className="flex flex-wrap gap-1.5">
            {player.is_captain && <Badge variant="dark">Kapetan</Badge>}
            {player.is_demo && <DemoBadge />}
          </div>
          <h3 className="font-display text-2xl leading-none font-extrabold uppercase">
            {linked ? (
              <Link href={`/igraci/${player.slug}`} className="stretched">
                {name}
              </Link>
            ) : (
              name
            )}
          </h3>
          <p className="text-sm text-green-100">
            {player.jersey_number !== null && <span>Broj {player.jersey_number}</span>}
            {player.position && <span> · {player.position}</span>}
            {player.height_cm && !player.is_minor && <span> · {player.height_cm} cm</span>}
          </p>
        </div>
      </div>
    </article>
  );
}
