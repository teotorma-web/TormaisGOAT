"use server";

import { z } from "zod";
import { formObject } from "@/lib/admin/form";
import type { ActionState } from "@/lib/admin/action-state";
import { emailButton, emailLayout, escapeHtml, sendEmail } from "@/lib/email";
import { site } from "@/lib/site";
import { createServiceClient } from "@/lib/supabase/admin";
import { AGE_GROUPS } from "./enrollment";
import { looksLikeBot, normalizeEmail } from "./spam";

/*
 * Javni obrasci (bez prijave). Baza posjetiteljima ne dopušta upis u ove
 * tablice, pa server piše service ključem – zato je ovdje sva provjera:
 * valjanost podataka, zaštita od botova i ograničenje učestalosti.
 */

const ok = (message: string): ActionState => ({ ok: true, message, at: Date.now() });
const fail = (message: string, fieldErrors?: Record<string, string>): ActionState => ({
  ok: false,
  message,
  fieldErrors,
  at: Date.now(),
});

function firstErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of error.issues) {
    const k = String(i.path[0] ?? "");
    if (k && !out[k]) out[k] = i.message;
  }
  return out;
}

const zEmail = z
  .string({ error: "Upišite e-mail adresu." })
  .trim()
  .min(1, "Upišite e-mail adresu.")
  .max(254, "Adresa je preduga.")
  .pipe(z.email("Upišite valjanu e-mail adresu."));

const zAgree = (message: string) => z.literal("on", { error: message });

const minutesAgo = (now: number, m: number) => new Date(now - m * 60_000).toISOString();

/* ------------------------------------------------------------ newsletter */

const NEWSLETTER_OK =
  "Hvala! Poslali smo vam e-poruku – kliknite poveznicu u njoj da potvrdite prijavu.";

async function sendConfirmation(email: string, confirmToken: string, unsubscribeToken: string) {
  const confirmUrl = `${site.url}/newsletter/potvrda?token=${confirmToken}`;
  const unsubscribeUrl = `${site.url}/newsletter/odjava?token=${unsubscribeToken}`;
  return sendEmail({
    to: email,
    subject: "Potvrdite prijavu na newsletter KK Koprivnica",
    text: `Pozdrav!\n\nZa primanje vijesti KK Koprivnica potvrdite prijavu:\n${confirmUrl}\n\nAko se niste vi prijavili, zanemarite ovu poruku – bez potvrde nećete primati e-poštu.\n\nKK Koprivnica`,
    html: emailLayout(
      "Potvrdite prijavu",
      `<p style="margin:0 0 12px;line-height:1.5">Pozdrav! Za primanje vijesti i rasporeda utakmica KK Koprivnica potvrdite prijavu:</p>${emailButton(confirmUrl, "Potvrđujem prijavu")}<p style="margin:0;line-height:1.5;color:#57534e">Ako se niste vi prijavili, zanemarite ovu poruku – bez potvrde nećete primati e-poštu.</p>`,
      `Poveznica vrijedi 7 dana. <a href="${escapeHtml(unsubscribeUrl)}" style="color:#57534e">Ne želim primati poruke</a>`,
    ),
    idempotencyKey: `newsletter-confirm-${confirmToken}`,
  });
}

const newsletterSchema = z.object({
  email: zEmail,
  privola: zAgree("Za prijavu je potrebna vaša suglasnost."),
});

export async function subscribeNewsletter(_prev: ActionState, formData: FormData) {
  const form = formObject(formData);
  const now = Date.now();
  // Botu glumimo uspjeh da ne bi mijenjao taktiku.
  if (looksLikeBot(form, now, 1500)) return ok(NEWSLETTER_OK);

  const parsed = newsletterSchema.safeParse(form);
  if (!parsed.success) return fail("Provjerite označena polja.", firstErrors(parsed.error));
  const email = normalizeEmail(parsed.data.email);

  const db = createServiceClient();
  const { data: existing, error: readError } = await db
    .from("newsletter_subscribers")
    .select("id, status, confirm_token, unsubscribe_token, updated_at")
    .eq("email", email)
    .maybeSingle();
  if (readError) return fail("Prijava trenutno nije moguća. Pokušajte kasnije.");

  // Odgovor je uvijek isti, da se iz njega ne može saznati tko je već prijavljen.
  if (existing?.status === "confirmed") return ok(NEWSLETTER_OK);
  if (existing?.status === "pending" && Date.parse(existing.updated_at) > now - 10 * 60_000) {
    return ok(NEWSLETTER_OK); // potvrda je nedavno poslana – ne zatrpavamo sanduče
  }

  // Ograničenje ukupnog broja novih prijava (zaštita od zlouporabe za slanje pošte).
  const { count } = await db
    .from("newsletter_subscribers")
    .select("id", { count: "exact", head: true })
    .eq("status", "pending")
    .gt("updated_at", minutesAgo(now, 60));
  if ((count ?? 0) >= 60)
    return fail("Previše prijava u kratkom vremenu. Pokušajte za sat vremena.");

  let row: { confirm_token: string; unsubscribe_token: string } | null = null;
  if (existing) {
    const { data, error } = await db
      .from("newsletter_subscribers")
      .update({
        status: "pending",
        confirm_token: crypto.randomUUID(),
        consent_at: new Date(now).toISOString(),
        unsubscribed_at: null,
      })
      .eq("id", existing.id)
      .select("confirm_token, unsubscribe_token")
      .single();
    if (error) return fail("Prijava trenutno nije moguća. Pokušajte kasnije.");
    row = data;
  } else {
    const { data, error } = await db
      .from("newsletter_subscribers")
      .insert({ email })
      .select("confirm_token, unsubscribe_token")
      .single();
    // 23505: istovremena prijava iste adrese – odgovor je isti.
    if (error)
      return error.code === "23505" ? ok(NEWSLETTER_OK) : fail("Prijava trenutno nije moguća.");
    row = data;
  }

  const sent = await sendConfirmation(email, row.confirm_token, row.unsubscribe_token);
  if (!sent) return fail("E-poruku trenutno ne možemo poslati. Pokušajte kasnije.");
  return ok(NEWSLETTER_OK);
}

const zToken = z.uuid();

export async function confirmNewsletter(token: string, _prev: ActionState): Promise<ActionState> {
  if (!zToken.safeParse(token).success) return fail("Poveznica nije ispravna.");
  const db = createServiceClient();
  const { data } = await db
    .from("newsletter_subscribers")
    .select("id, status, updated_at")
    .eq("confirm_token", token)
    .maybeSingle();
  if (!data) {
    return fail(
      "Poveznica nije valjana ili je već iskorištena. Ako niste prijavljeni, prijavite se ponovno.",
    );
  }
  if (data.status === "confirmed") return ok("Prijava je već potvrđena. Hvala!");
  if (data.status !== "pending" || Date.parse(data.updated_at) < Date.now() - 7 * 24 * 3600_000) {
    return fail("Poveznica je istekla. Prijavite se ponovno u podnožju stranice.");
  }
  const { error } = await db
    .from("newsletter_subscribers")
    .update({ status: "confirmed", confirmed_at: new Date().toISOString() })
    .eq("id", data.id)
    .eq("status", "pending");
  if (error) return fail("Potvrda nije uspjela. Pokušajte ponovno.");
  return ok("Prijava je potvrđena. Hvala što pratite KK Koprivnica!");
}

/** Odjava je uvijek moguća i ne otkriva postoji li adresa. */
export async function unsubscribeNewsletter(token: string): Promise<boolean> {
  if (!zToken.safeParse(token).success) return false;
  const { error } = await createServiceClient()
    .from("newsletter_subscribers")
    .update({ status: "unsubscribed", unsubscribed_at: new Date().toISOString() })
    .eq("unsubscribe_token", token)
    .neq("status", "unsubscribed");
  return !error;
}

export async function unsubscribeAction(token: string, _prev: ActionState): Promise<ActionState> {
  return (await unsubscribeNewsletter(token))
    ? ok("Odjavljeni ste. Više vam nećemo slati newsletter.")
    : fail("Odjava nije uspjela. Pokušajte ponovno ili nam se javite.");
}

/* ---------------------------------------------------------------- kontakt */

const contactSchema = z.object({
  name: z
    .string({ error: "Upišite ime." })
    .trim()
    .min(2, "Upišite ime i prezime.")
    .max(120, "Najviše 120 znakova."),
  email: zEmail,
  subject: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().max(160, "Najviše 160 znakova.").optional(),
  ),
  message: z
    .string({ error: "Upišite poruku." })
    .trim()
    .min(10, "Poruka je prekratka (najmanje 10 znakova).")
    .max(5000, "Poruka smije imati najviše 5000 znakova."),
  privola: zAgree("Potrebna je vaša suglasnost za obradu podataka."),
});

export async function sendContactMessage(_prev: ActionState, formData: FormData) {
  const form = formObject(formData);
  const now = Date.now();
  const thanks = "Hvala! Poruka je poslana – odgovorit ćemo vam e-poštom.";
  if (looksLikeBot(form, now, 3000)) return ok(thanks);

  const parsed = contactSchema.safeParse(form);
  if (!parsed.success) return fail("Provjerite označena polja.", firstErrors(parsed.error));
  const v = { ...parsed.data, email: normalizeEmail(parsed.data.email) };

  const db = createServiceClient();
  const [perSender, total] = await Promise.all([
    db
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("email", v.email)
      .gt("created_at", minutesAgo(now, 60)),
    db
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .gt("created_at", minutesAgo(now, 10)),
  ]);
  if ((perSender.count ?? 0) >= 3) {
    return fail("Već ste nam poslali nekoliko poruka. Odgovorit ćemo uskoro – pokušajte kasnije.");
  }
  if ((total.count ?? 0) >= 30) return fail("Trenutno primamo previše poruka. Pokušajte kasnije.");

  const { data: saved, error } = await db
    .from("contact_messages")
    .insert({ name: v.name, email: v.email, subject: v.subject ?? null, message: v.message })
    .select("id")
    .single();
  if (error) return fail("Slanje nije uspjelo. Pokušajte ponovno.");

  // Obavijest klubu (ako je postavljena adresa). Poruka je ionako spremljena u adminu.
  const inbox = process.env.CONTACT_INBOX;
  if (inbox) {
    await sendEmail({
      to: inbox,
      replyTo: v.email,
      subject: `Nova poruka s web stranice: ${v.subject ?? v.name}`.slice(0, 180),
      text: `Od: ${v.name} <${v.email}>\nTema: ${v.subject ?? "—"}\n\n${v.message}\n\nSve poruke: ${site.url}/admin/poruke`,
      html: emailLayout(
        "Nova poruka s web stranice",
        `<p style="margin:0 0 8px"><strong>Od:</strong> ${escapeHtml(v.name)} &lt;${escapeHtml(v.email)}&gt;</p><p style="margin:0 0 16px"><strong>Tema:</strong> ${escapeHtml(v.subject ?? "—")}</p><p style="margin:0;white-space:pre-wrap;line-height:1.5">${escapeHtml(v.message)}</p>${emailButton(`${site.url}/admin/poruke`, "Otvori u adminu")}`,
        "Odgovorom na ovu e-poruku pišete izravno pošiljatelju.",
      ),
      idempotencyKey: `contact-${saved.id}`,
    });
  }
  return ok(thanks);
}

/* ---------------------------------------------------------- upis djeteta */

const enrollmentSchema = z.object({
  name: z
    .string({ error: "Upišite ime i prezime." })
    .trim()
    .min(2, "Upišite ime i prezime roditelja.")
    .max(120, "Najviše 120 znakova."),
  email: zEmail,
  phone: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z
      .string()
      .trim()
      .regex(/^[+\d][\d\s/()-]{5,24}$/, "Upišite valjan broj telefona (npr. 091 234 5678).")
      .optional(),
  ),
  age_group: z.enum(AGE_GROUPS, { error: "Odaberite dobnu skupinu." }),
  message: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z.string().trim().max(2000, "Najviše 2000 znakova.").optional(),
  ),
  privola: zAgree("Potrebna je vaša suglasnost za obradu podataka."),
});

export async function sendEnrollmentRequest(_prev: ActionState, formData: FormData) {
  const form = formObject(formData);
  const now = Date.now();
  const thanks = "Hvala! Upit je zaprimljen – javit ćemo vam se s terminom probnog treninga.";
  if (looksLikeBot(form, now, 3000)) return ok(thanks);

  const parsed = enrollmentSchema.safeParse(form);
  if (!parsed.success) return fail("Provjerite označena polja.", firstErrors(parsed.error));
  const v = { ...parsed.data, email: normalizeEmail(parsed.data.email) };

  const db = createServiceClient();
  const [perSender, total] = await Promise.all([
    db
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("email", v.email)
      .gt("created_at", minutesAgo(now, 60)),
    db
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .gt("created_at", minutesAgo(now, 10)),
  ]);
  if ((perSender.count ?? 0) >= 3) {
    return fail("Upit smo već zaprimili. Javit ćemo se uskoro – pokušajte kasnije.");
  }
  if ((total.count ?? 0) >= 30) return fail("Trenutno primamo previše upita. Pokušajte kasnije.");

  const subject = `Upis u školu košarke (${v.age_group})`;
  const { data: saved, error } = await db
    .from("contact_messages")
    .insert({
      kind: "upis",
      name: v.name,
      email: v.email,
      phone: v.phone ?? null,
      age_group: v.age_group,
      subject,
      message: v.message ?? "—",
    })
    .select("id")
    .single();
  if (error) return fail("Slanje nije uspjelo. Pokušajte ponovno.");

  const inbox = process.env.CONTACT_INBOX;
  if (inbox) {
    await sendEmail({
      to: inbox,
      replyTo: v.email,
      subject: `Novi upis: ${v.name} (${v.age_group})`.slice(0, 180),
      text: `Roditelj: ${v.name} <${v.email}>\nTelefon: ${v.phone ?? "—"}\nDobna skupina: ${v.age_group}\n\n${v.message ?? ""}\n\nSvi upiti: ${site.url}/admin/poruke?prikaz=upisi`,
      html: emailLayout(
        "Novi upit za upis",
        `<p style="margin:0 0 8px"><strong>Roditelj:</strong> ${escapeHtml(v.name)} &lt;${escapeHtml(v.email)}&gt;</p><p style="margin:0 0 8px"><strong>Telefon:</strong> ${escapeHtml(v.phone ?? "—")}</p><p style="margin:0 0 16px"><strong>Dobna skupina:</strong> ${escapeHtml(v.age_group)}</p>${v.message ? `<p style="margin:0;white-space:pre-wrap;line-height:1.5">${escapeHtml(v.message)}</p>` : ""}${emailButton(`${site.url}/admin/poruke?prikaz=upisi`, "Otvori u adminu")}`,
        "Odgovorom na ovu e-poruku pišete izravno roditelju.",
      ),
      idempotencyKey: `enrollment-${saved.id}`,
    });
  }
  return ok(thanks);
}
