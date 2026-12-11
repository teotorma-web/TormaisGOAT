"use client";

import { Analytics as VercelAnalytics } from "@vercel/analytics/next";

/*
 * Statistika posjeta (Vercel Web Analytics): bez kolačića i bez praćenja
 * pojedinca. Admin se ne broji, a iz adrese se uklanjaju parametri jer neke
 * poveznice (potvrda i odjava newslettera) sadrže osobne tokene.
 */
export function Analytics() {
  return (
    <VercelAnalytics
      beforeSend={(event) => {
        const url = new URL(event.url);
        if (url.pathname.startsWith("/admin")) return null;
        url.search = "";
        url.hash = "";
        return { ...event, url: url.toString() };
      }}
    />
  );
}
