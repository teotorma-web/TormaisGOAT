import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { supabaseUrl } from "./env";

/**
 * Service role klijent: ZAOBILAZI RLS. Samo na serveru i samo za radnje koje
 * javnost pokreće bez prijave, a baza ih inače ne dopušta (newsletter, kontakt forma),
 * te za popis e-mail adresa korisnika u adminu (samo administrator).
 * Nikad ga ne koristiti za čitanje sadržaja koji se prikazuje posjetiteljima.
 */
export function createServiceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key)
    throw new Error("Nedostaje SUPABASE_SERVICE_ROLE_KEY (samo server, vidi .env.example).");
  return createClient<Database>(supabaseUrl(), key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
