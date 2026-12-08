/** Osnovni podaci o klubu. Samo provjereni podaci: godina osnutka piše na službenom logotipu. */
export const site = {
  name: "KK Koprivnica",
  shortName: "KK Koprivnica",
  description: "Službena stranica Košarkaškog kluba Koprivnica.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  foundedYear: 1973,
  locale: "hr-HR",
  timeZone: "Europe/Zagreb",
} as const;
