import { PageHeader } from "@/components/admin/ui";
import { lookups, type LookupKind } from "@/lib/admin/lookups";
import { seasonOptions } from "@/lib/admin/options";
import { EDITORS, requirePageRole } from "@/lib/auth";
import { LookupManager } from "./lookup-manager";

/** Zajednička stranica za uređivanje šifrarnika (koriste je i sponzori i povijest). */
export async function LookupPage({ kind, back = true }: { kind: LookupKind; back?: boolean }) {
  const { supabase } = await requirePageRole(EDITORS);
  const cfg = lookups[kind];

  const [{ data }, seasons] = await Promise.all([
    supabase
      .from(cfg.table as "opponents")
      .select("*")
      .order(cfg.orderBy as "name"),
    seasonOptions(supabase),
  ]);

  return (
    <>
      <PageHeader
        title={cfg.title}
        description={cfg.description}
        back={back ? { href: "/admin/sifrarnici", label: "Šifrarnici" } : undefined}
      />
      <LookupManager
        kind={kind}
        rows={(data ?? []) as unknown as (Record<string, unknown> & { id: string })[]}
        seasons={seasons}
      />
    </>
  );
}
