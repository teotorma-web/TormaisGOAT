import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/ui";
import { lookups } from "@/lib/admin/lookups";
import { EDITORS, requirePageRole } from "@/lib/auth";

export const metadata: Metadata = { title: "Šifrarnici" };

export default async function Page() {
  await requirePageRole(EDITORS);
  return (
    <>
      <PageHeader
        title="Šifrarnici"
        description="Osnovni podaci koje koriste utakmice, momčadi i tablice."
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(lookups)
          .filter(([, cfg]) => !("inIndex" in cfg) || cfg.inIndex !== false)
          .map(([kind, cfg]) => (
            <li key={kind}>
              <Link
                href={`/admin/sifrarnici/${kind}`}
                className="block h-full rounded-2xl border border-neutral-200 bg-white p-5 transition-shadow hover:shadow-md"
              >
                <span className="font-display text-2xl font-bold text-green-900 uppercase">
                  {cfg.title}
                </span>
                <span className="mt-1 block text-sm text-neutral-600">{cfg.description}</span>
              </Link>
            </li>
          ))}
      </ul>
    </>
  );
}
