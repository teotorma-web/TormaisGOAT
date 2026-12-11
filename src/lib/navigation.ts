export type NavItem = { href: string; label: string };

/** Glavna navigacija (header i mobilni izbornik). */
export const mainNav: NavItem[] = [
  { href: "/povijest", label: "Povijest" },
  { href: "/momcadi", label: "Momčadi" },
  { href: "/utakmice", label: "Utakmice" },
  { href: "/tablica", label: "Tablica" },
  { href: "/novosti", label: "Novosti" },
  { href: "/galerije", label: "Galerije" },
  { href: "/sponzori", label: "Sponzori" },
  { href: "/kontakt", label: "Kontakt" },
];

/** Stupci u footeru. */
export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: "Klub",
    items: [
      { href: "/povijest", label: "Povijest" },
      { href: "/momcadi", label: "Momčadi" },
      { href: "/sponzori", label: "Sponzori" },
    ],
  },
  {
    title: "Sezona",
    items: [
      { href: "/utakmice", label: "Utakmice i rezultati" },
      { href: "/tablica", label: "Tablica" },
      { href: "/novosti", label: "Novosti" },
      { href: "/galerije", label: "Galerije" },
    ],
  },
  {
    title: "Info",
    items: [
      { href: "/upisi", label: "Upiši dijete" },
      { href: "/kontakt", label: "Kontakt" },
      { href: "/privatnost", label: "Pravila privatnosti" },
    ],
  },
];

/** Je li link aktivan za trenutnu putanju (uključuje podstranice, npr. /novosti/clanak). */
export function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}
