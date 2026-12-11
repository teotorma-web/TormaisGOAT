import { EDITORS, getCurrentUser } from "@/lib/auth";
import { MATCH_IMAGE_SELECT, renderMatchImage } from "@/lib/social/match-image";
import { createSessionClient } from "@/lib/supabase/server";

/** Slika utakmice za društvene mreže. Samo za urednike; ?preuzmi=1 nudi spremanje. */
export async function GET(request: Request, ctx: RouteContext<"/admin/utakmice/[id]/slika">) {
  const user = await getCurrentUser();
  if (!user) return new Response("Niste prijavljeni.", { status: 401 });
  if (!user.role || !EDITORS.includes(user.role)) {
    return new Response("Nemate ovlasti.", { status: 403 });
  }

  const { id } = await ctx.params;
  const supabase = await createSessionClient();
  const { data: m } = await supabase
    .from("matches")
    .select(MATCH_IMAGE_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (!m || !m.opponent) return new Response("Utakmica nije pronađena.", { status: 404 });

  const image = await renderMatchImage({ ...m, opponent: m.opponent });
  const result = m.status === "finished";
  const headers = new Headers(image.headers);
  headers.set("Cache-Control", "private, no-store");
  if (new URL(request.url).searchParams.get("preuzmi") === "1") {
    const day = m.starts_at.slice(0, 10);
    headers.set(
      "Content-Disposition",
      `attachment; filename="kk-koprivnica-${result ? "rezultat" : "najava"}-${day}.png"`,
    );
  }
  return new Response(image.body, { status: 200, headers });
}
