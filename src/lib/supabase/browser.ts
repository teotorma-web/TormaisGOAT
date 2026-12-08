import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";
import { supabaseAnonKey, supabaseUrl } from "./env";

/** Klijent u pregledniku (npr. upload fotografija u adminu). */
export function createBrowserSupabase() {
  return createBrowserClient<Database>(supabaseUrl(), supabaseAnonKey());
}
