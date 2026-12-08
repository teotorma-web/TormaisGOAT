import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseAnonKey, supabaseUrl } from "./env";

/**
 * Klijent za javne stranice: anonimni ključ, bez kolačića i sesije.
 * Ne čita kolačiće pa se rezultati smiju keširati ("use cache") i dijeliti
 * među posjetiteljima; RLS u bazi osigurava da vraća samo javni sadržaj.
 */
export function createPublicClient() {
  return createClient(supabaseUrl(), supabaseAnonKey(), {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
