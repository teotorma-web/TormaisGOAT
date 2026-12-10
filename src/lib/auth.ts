import "server-only";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createSessionClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type Role = Database["public"]["Enums"]["app_role"];

export const roleLabels: Record<Role, string> = {
  admin: "Administrator",
  urednik: "Urednik",
  fotograf: "Fotograf",
};

/** Tko smije što (isto kao RLS u bazi: is_editor = admin + urednik). */
export const EDITORS: Role[] = ["admin", "urednik"];
export const ADMINS: Role[] = ["admin"];
export const STAFF: Role[] = ["admin", "urednik", "fotograf"];

export type Staff = {
  id: string;
  email: string;
  fullName: string | null;
  role: Role | null;
};

/**
 * Data Access Layer: jedino mjesto koje čita sesiju. React cache() osigurava
 * jedan upit po zahtjevu. Vraća null ako korisnik nije prijavljen.
 */
export const getCurrentUser = cache(async (): Promise<Staff | null> => {
  // Supabase klijent i getClaims() čitaju trenutno vrijeme (istek tokena),
  // pa to mora biti izvan statičke ljuske – tek pri zahtjevu.
  await io();
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", claims.sub)
    .maybeSingle();

  return {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : "",
    fullName: profile?.full_name ?? null,
    role: profile?.role ?? null,
  };
});

/**
 * Za admin stranice: preusmjerava na prijavu ako korisnik nije prijavljen,
 * a na početnu admina ako nema potrebnu ulogu.
 */
export async function requirePageRole(roles: Role[] = STAFF) {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/prijava");
  if (!user.role || !roles.includes(user.role)) redirect("/admin?zabranjeno=1");
  return { user, supabase: await createSessionClient() };
}

export class AuthError extends Error {}

/**
 * Za Server Actions: baca grešku umjesto preusmjeravanja. Svaka akcija je
 * zaseban javni endpoint, pa se provjera radi u svakoj akciji.
 */
export async function requireActionRole(roles: Role[]) {
  const user = await getCurrentUser();
  if (!user) throw new AuthError("Niste prijavljeni. Prijavite se ponovno.");
  if (!user.role || !roles.includes(user.role)) {
    throw new AuthError("Nemate ovlasti za ovu radnju.");
  }
  return { user, supabase: await createSessionClient() };
}

export function can(user: Staff | null, roles: Role[]) {
  return !!user?.role && roles.includes(user.role);
}
