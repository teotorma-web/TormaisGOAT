/** Javne Supabase postavke (smiju u preglednik: zaštitu podataka radi RLS u bazi). */
export function supabaseUrl() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) throw new Error("Nedostaje NEXT_PUBLIC_SUPABASE_URL (vidi .env.example).");
  return url;
}

export function supabaseAnonKey() {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!key) throw new Error("Nedostaje NEXT_PUBLIC_SUPABASE_ANON_KEY (vidi .env.example).");
  return key;
}

/** Javni URL datoteke iz bucketa "media". */
export function mediaUrl(path: string | null | undefined) {
  if (!path) return null;
  return `${supabaseUrl()}/storage/v1/object/public/media/${path}`;
}
