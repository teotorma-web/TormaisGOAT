import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";
import { supabaseAnonKey, supabaseUrl } from "./env";

/**
 * Klijent za prijavljeno osoblje (admin): sesija iz kolačića, prava po ulozi (RLS).
 * Koristi se u Server Components, Server Actions i Route Handlers.
 */
export async function createSessionClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(supabaseUrl(), supabaseAnonKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Pozvano iz Server Componenta, gdje se kolačići ne mogu postaviti.
          // Sesiju tada osvježava proxy.ts.
        }
      },
    },
  });
}
