import { site } from "@/lib/site";

/*
 * Formatiranje datuma uvijek u zagrebačkoj vremenskoj zoni, neovisno o tome
 * gdje server radi (Vercel je u UTC-u). Ulaz je uvijek ISO tekst iz baze,
 * pa je rezultat isti za svaki render i smije biti dio keširanog HTML-a.
 */

const tz = site.timeZone;
const locale = site.locale;

const dateLong = new Intl.DateTimeFormat(locale, {
  timeZone: tz,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const dateShort = new Intl.DateTimeFormat(locale, {
  timeZone: tz,
  day: "numeric",
  month: "numeric",
  year: "numeric",
});
const dayMonth = new Intl.DateTimeFormat(locale, {
  timeZone: tz,
  day: "numeric",
  month: "short",
});
const weekdayShort = new Intl.DateTimeFormat(locale, { timeZone: tz, weekday: "short" });
const time = new Intl.DateTimeFormat(locale, {
  timeZone: tz,
  hour: "2-digit",
  minute: "2-digit",
});

/** npr. "subota, 19. prosinca 2026." */
export const formatDateLong = (iso: string) => dateLong.format(new Date(iso));
/** npr. "19. 12. 2026." */
export const formatDateShort = (iso: string) => dateShort.format(new Date(iso));
/** npr. "19. pro" */
export const formatDayMonth = (iso: string) => dayMonth.format(new Date(iso));
/** npr. "sub" */
export const formatWeekday = (iso: string) => weekdayShort.format(new Date(iso));
/** npr. "19:00" */
export const formatTime = (iso: string) => time.format(new Date(iso));

/** Samo datum (YYYY-MM-DD iz stupca tipa date) – bez pomaka zbog vremenske zone. */
export function formatPlainDate(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return `${d}. ${m}. ${y}.`;
}

/** Hrvatska množina: plural(n, "fotografija", "fotografije", "fotografija"). */
export function plural(n: number, one: string, few: string, many: string) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
