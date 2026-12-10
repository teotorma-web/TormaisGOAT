import type { Role } from "@/lib/auth";

export type AdminNavItem = { href: string; label: string; roles: Role[] };

const E: Role[] = ["admin", "urednik"];

export const adminNav: { group: string; items: AdminNavItem[] }[] = [
  {
    group: "Pregled",
    items: [{ href: "/admin", label: "Nadzorna ploča", roles: ["admin", "urednik", "fotograf"] }],
  },
  {
    group: "Sezona",
    items: [
      { href: "/admin/utakmice", label: "Utakmice i rezultati", roles: E },
      { href: "/admin/tablica", label: "Tablica", roles: E },
      { href: "/admin/momcadi", label: "Momčadi", roles: E },
      { href: "/admin/igraci", label: "Igrači", roles: E },
    ],
  },
  {
    group: "Sadržaj",
    items: [
      { href: "/admin/novosti", label: "Novosti", roles: E },
      { href: "/admin/galerije", label: "Galerije", roles: ["admin", "urednik", "fotograf"] },
      { href: "/admin/sponzori", label: "Sponzori", roles: E },
      { href: "/admin/povijest", label: "Povijest kluba", roles: E },
    ],
  },
  {
    group: "Komunikacija",
    items: [
      { href: "/admin/poruke", label: "Poruke", roles: E },
      { href: "/admin/newsletter", label: "Newsletter", roles: E },
    ],
  },
  {
    group: "Postavke",
    items: [
      { href: "/admin/sifrarnici", label: "Šifrarnici", roles: E },
      { href: "/admin/postavke", label: "Podaci kluba", roles: ["admin"] },
      { href: "/admin/korisnici", label: "Korisnici i uloge", roles: ["admin"] },
      { href: "/admin/racun", label: "Moj račun", roles: ["admin", "urednik", "fotograf"] },
    ],
  },
];
