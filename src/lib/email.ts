import "server-only";
import { Resend } from "resend";

export type Email = {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
  headers?: Record<string, string>;
  /** Isti ključ unutar 24 h = Resend ne šalje ponovno (zaštita od dvostrukog klika). */
  idempotencyKey?: string;
};

/** Je li slanje e-pošte postavljeno (Resend ključ i adresa pošiljatelja). */
export function emailConfigured() {
  return !!process.env.RESEND_API_KEY && !!process.env.EMAIL_FROM;
}

/**
 * Šalje e-poštu preko Resenda. Bez ključa u razvoju samo ispiše poruku u
 * konzolu servera (da se tijek može testirati), a u produkciji vrati false.
 */
export async function sendEmail(email: Email): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    if (process.env.NODE_ENV !== "production") {
      console.info(
        `[e-pošta – razvoj, nije poslano] Za: ${email.to}\n${email.subject}\n${email.text}`,
      );
      return true;
    }
    console.error("[e-pošta] RESEND_API_KEY ili EMAIL_FROM nisu postavljeni.");
    return false;
  }
  const { error } = await new Resend(key).emails.send(
    {
      from,
      to: email.to,
      subject: email.subject,
      text: email.text,
      html: email.html,
      replyTo: email.replyTo,
      headers: email.headers,
    },
    email.idempotencyKey ? { idempotencyKey: email.idempotencyKey } : undefined,
  );
  if (error) {
    console.error("[e-pošta] slanje nije uspjelo:", error.name, error.message);
    return false;
  }
  return true;
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** Jednostavan, čitljiv HTML predložak u bojama kluba. */
export function emailLayout(title: string, bodyHtml: string, footerHtml = "") {
  return `<!doctype html><html lang="hr"><body style="margin:0;background:#f5f5f4;font-family:Arial,Helvetica,sans-serif;color:#0a2219">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:#144430;padding:20px 28px;color:#ffffff;font-weight:bold;font-size:18px;letter-spacing:1px">KK KOPRIVNICA</td></tr>
<tr><td style="height:4px;background:#F18519"></td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 16px;font-size:22px;color:#144430">${escapeHtml(title)}</h1>
${bodyHtml}
</td></tr>
${footerHtml ? `<tr><td style="padding:16px 28px;border-top:1px solid #e7e5e4;font-size:12px;color:#57534e">${footerHtml}</td></tr>` : ""}
</table></td></tr></table></body></html>`;
}

export function emailButton(href: string, label: string) {
  return `<p style="margin:24px 0"><a href="${escapeHtml(href)}" style="display:inline-block;background:#F18519;color:#0a2219;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:999px">${escapeHtml(label)}</a></p>`;
}
