import "server-only";
import type { createSessionClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createSessionClient>>;
export type Option = { value: string; label: string };

/** Popisi za padajuće izbornike u admin formama (čitaju se sesijom, uz RLS). */

export async function currentSeason(supabase: Client) {
  const { data } = await supabase
    .from("seasons")
    .select("id, name")
    .eq("is_current", true)
    .maybeSingle();
  return data;
}

export async function teamOptions(supabase: Client): Promise<Option[]> {
  const season = await currentSeason(supabase);
  if (!season) return [];
  const { data } = await supabase
    .from("teams")
    .select("id, name")
    .eq("season_id", season.id)
    .order("sort_order")
    .order("name");
  return (data ?? []).map((t) => ({ value: t.id, label: t.name }));
}

export async function opponentOptions(supabase: Client): Promise<Option[]> {
  const { data } = await supabase.from("opponents").select("id, name, city").order("name");
  return (data ?? []).map((o) => ({
    value: o.id,
    label: o.city ? `${o.name} (${o.city})` : o.name,
  }));
}

export async function venueOptions(supabase: Client): Promise<Option[]> {
  const { data } = await supabase.from("venues").select("id, name, city").order("name");
  return (data ?? []).map((v) => ({
    value: v.id,
    label: v.city ? `${v.name}, ${v.city}` : v.name,
  }));
}

export async function competitionOptions(supabase: Client): Promise<Option[]> {
  const season = await currentSeason(supabase);
  if (!season) return [];
  const { data } = await supabase
    .from("competitions")
    .select("id, name")
    .eq("season_id", season.id)
    .order("name");
  return (data ?? []).map((c) => ({ value: c.id, label: c.name }));
}

export async function seasonOptions(supabase: Client): Promise<Option[]> {
  const { data } = await supabase
    .from("seasons")
    .select("id, name, is_current")
    .order("name", { ascending: false });
  return (data ?? []).map((s) => ({
    value: s.id,
    label: s.is_current ? `${s.name} (tekuća)` : s.name,
  }));
}

export async function categoryOptions(supabase: Client): Promise<Option[]> {
  const { data } = await supabase.from("categories").select("id, name").order("sort_order");
  return (data ?? []).map((c) => ({ value: c.id, label: c.name }));
}
