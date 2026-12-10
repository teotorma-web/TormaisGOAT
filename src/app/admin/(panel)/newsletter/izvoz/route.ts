import { can, EDITORS, getCurrentUser } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";

/** CSV s potvrđenim pretplatnicima (za uvoz u alat za slanje newslettera). */
export async function GET() {
  const user = await getCurrentUser();
  if (!user || !can(user, EDITORS)) return new Response("Zabranjeno", { status: 403 });

  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("newsletter_subscribers")
    .select("email, confirmed_at")
    .eq("status", "confirmed")
    .order("confirmed_at");
  if (error) return new Response("Greška pri čitanju", { status: 500 });

  // Zaštita od formula u Excelu (=, +, -, @ na početku ćelije).
  const cell = (v: string) => `"${(/^[=+\-@]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
  const rows = [
    "email,potvrdeno",
    ...data.map((r) => `${cell(r.email)},${cell(r.confirmed_at ?? "")}`),
  ];
  const day = new Date().toISOString().slice(0, 10);
  return new Response("﻿" + rows.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="newsletter-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
