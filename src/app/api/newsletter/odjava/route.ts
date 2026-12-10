import { unsubscribeNewsletter } from "@/lib/forms/actions";

/**
 * Odjava jednim klikom iz programa za e-poštu (RFC 8058, zaglavlje
 * List-Unsubscribe-Post). Gmail i drugi šalju POST na ovu adresu.
 */
export async function POST(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  await unsubscribeNewsletter(token);
  // Uvijek isti odgovor – ne otkrivamo postoji li adresa.
  return new Response(null, { status: 204 });
}
