/*
 * Konfiguracija "šifrarnika" – manjih tablica koje se uređuju istim obrascem.
 * Samo podaci (bez funkcija), pa je koriste i server (validacija, upis) i
 * preglednik (forme). Ključ (npr. "protivnici") je dio adrese stranice.
 */

export type LookupField = {
  name: string;
  label: string;
  type: "text" | "number" | "checkbox" | "date" | "textarea" | "select" | "url" | "image";
  required?: boolean;
  max?: number;
  min?: number;
  hint?: string;
  /** Za select: fiksne opcije ili popis iz baze. */
  options?: { value: string; label: string }[];
  optionsFrom?: "seasons";
  /** Za image: mapa u javnom bucketu i traži li se potvrda o maloljetnicima. */
  folder?: "sponzori" | "povijest";
  consent?: boolean;
};

export type LookupConfig = {
  table:
    | "seasons"
    | "categories"
    | "competitions"
    | "opponents"
    | "venues"
    | "staff_members"
    | "sponsors"
    | "history_entries";
  /** Prikazuje se na popisu šifrarnika (sponzori i povijest imaju vlastite stavke izbornika). */
  inIndex?: boolean;
  title: string;
  singular: string;
  description: string;
  fields: LookupField[];
  /** Stupci prikazani u popisu. */
  columns: string[];
  orderBy: string;
  /** Polje iz kojeg se automatski radi slug (ako tablica ima slug). */
  slugFrom?: string;
  /** Oznake keša javne stranice koje treba osvježiti nakon promjene. */
  tags: string[];
};

export const lookups = {
  sezone: {
    table: "seasons",
    title: "Sezone",
    singular: "sezonu",
    description:
      "Samo jedna sezona može biti tekuća. Javna stranica prikazuje momčadi, utakmice i tablicu tekuće sezone.",
    fields: [
      { name: "name", label: "Naziv", type: "text", required: true, max: 40, hint: "npr. 2026/27" },
      { name: "starts_on", label: "Početak", type: "date" },
      { name: "ends_on", label: "Kraj", type: "date" },
      { name: "is_current", label: "Tekuća sezona", type: "checkbox" },
    ],
    columns: ["name", "starts_on", "ends_on", "is_current"],
    orderBy: "name",
    tags: ["seasons", "teams", "matches", "standings"],
  },
  kategorije: {
    table: "categories",
    title: "Kategorije",
    singular: "kategoriju",
    description:
      "Seniori, juniori, kadeti… Kategorije označene kao mlađe smatraju se maloljetnima (strože zaštite privatnosti).",
    fields: [
      { name: "name", label: "Naziv", type: "text", required: true, max: 60 },
      { name: "is_youth", label: "Mlađa kategorija (maloljetnici)", type: "checkbox" },
      { name: "sort_order", label: "Redoslijed", type: "number", min: 0, max: 999 },
    ],
    columns: ["name", "is_youth", "sort_order"],
    orderBy: "sort_order",
    slugFrom: "name",
    tags: ["teams"],
  },
  natjecanja: {
    table: "competitions",
    title: "Natjecanja",
    singular: "natjecanje",
    description: "Lige, kupovi i turniri po sezonama.",
    fields: [
      {
        name: "season_id",
        label: "Sezona",
        type: "select",
        required: true,
        optionsFrom: "seasons",
      },
      { name: "name", label: "Naziv", type: "text", required: true, max: 120 },
      { name: "short_name", label: "Kratki naziv", type: "text", max: 40 },
      {
        name: "kind",
        label: "Vrsta",
        type: "select",
        required: true,
        options: [
          { value: "liga", label: "Liga" },
          { value: "kup", label: "Kup" },
          { value: "turnir", label: "Turnir" },
          { value: "prijateljska", label: "Prijateljske utakmice" },
        ],
      },
    ],
    columns: ["name", "short_name", "kind"],
    orderBy: "name",
    tags: ["matches", "standings"],
  },
  protivnici: {
    table: "opponents",
    title: "Protivnici",
    singular: "protivnika",
    description: "Klubovi protiv kojih igramo. Upisujte službene nazive klubova.",
    fields: [
      { name: "name", label: "Naziv kluba", type: "text", required: true, max: 120 },
      { name: "short_name", label: "Kratki naziv", type: "text", max: 40 },
      { name: "city", label: "Grad", type: "text", max: 80 },
    ],
    columns: ["name", "short_name", "city"],
    orderBy: "name",
    tags: ["matches"],
  },
  dvorane: {
    table: "venues",
    title: "Dvorane",
    singular: "dvoranu",
    description: "Dvorane u kojima se igraju utakmice.",
    fields: [
      { name: "name", label: "Naziv", type: "text", required: true, max: 120 },
      { name: "address", label: "Adresa", type: "text", max: 200 },
      { name: "city", label: "Grad", type: "text", max: 80 },
    ],
    columns: ["name", "city"],
    orderBy: "name",
    tags: ["matches"],
  },
  "strucni-stozer": {
    table: "staff_members",
    title: "Stručni stožer",
    singular: "člana stožera",
    description:
      "Treneri i ostali članovi stožera. U momčad ih dodajete na stranici momčadi (uz ulogu, npr. glavni trener).",
    fields: [
      { name: "full_name", label: "Ime i prezime", type: "text", required: true, max: 120 },
      { name: "bio", label: "Kratka biografija", type: "textarea", max: 2000 },
    ],
    columns: ["full_name"],
    orderBy: "full_name",
    tags: ["teams"],
  },
  sponzori: {
    table: "sponsors",
    inIndex: false,
    title: "Sponzori",
    singular: "sponzora",
    description:
      "Upisujte samo stvarne, potvrđene sponzore i logotipe koje je sponzor odobrio za korištenje.",
    fields: [
      { name: "name", label: "Naziv", type: "text", required: true, max: 120 },
      {
        name: "tier",
        label: "Razina",
        type: "select",
        required: true,
        options: [
          { value: "generalni", label: "Generalni sponzor" },
          { value: "zlatni", label: "Zlatni sponzor" },
          { value: "srebrni", label: "Srebrni sponzor" },
          { value: "partner", label: "Partner" },
          { value: "medijski", label: "Medijski partner" },
        ],
      },
      { name: "website_url", label: "Web stranica", type: "url", hint: "https://…" },
      { name: "sort_order", label: "Redoslijed", type: "number", min: 0, max: 999 },
      { name: "active", label: "Aktivan (prikazuje se na stranici)", type: "checkbox" },
      { name: "description", label: "Kratki opis", type: "textarea", max: 500 },
      {
        name: "logo_path",
        label: "Logotip",
        type: "image",
        folder: "sponzori",
        consent: false,
        hint: "PNG s prozirnom pozadinom ili WebP. Smanjuje se na 800 px.",
      },
    ],
    columns: ["name", "tier", "active"],
    orderBy: "sort_order",
    tags: ["sponsors"],
  },
  povijest: {
    table: "history_entries",
    inIndex: false,
    title: "Povijest kluba",
    singular: "zapis",
    description:
      "Važni trenuci kluba, poredani po redoslijedu. Upisujte samo provjerene podatke (izvor: klupski arhiv).",
    fields: [
      { name: "year", label: "Godina", type: "number", min: 1900, max: 2100 },
      { name: "title", label: "Naslov", type: "text", required: true, max: 160 },
      {
        name: "status",
        label: "Status",
        type: "select",
        required: true,
        options: [
          { value: "draft", label: "Nacrt (nije javno)" },
          { value: "published", label: "Objavljeno" },
        ],
      },
      { name: "sort_order", label: "Redoslijed", type: "number", min: 0, max: 999 },
      { name: "body", label: "Tekst", type: "textarea", max: 5000 },
      {
        name: "image_path",
        label: "Fotografija",
        type: "image",
        folder: "povijest",
        consent: true,
        hint: "Samo fotografije za koje klub ima pravo objave (npr. iz klupskog arhiva).",
      },
    ],
    columns: ["title", "year", "status"],
    orderBy: "sort_order",
    tags: ["history"],
  },
} satisfies Record<string, LookupConfig>;

export type LookupKind = keyof typeof lookups;

export function isLookupKind(v: string): v is LookupKind {
  return Object.hasOwn(lookups, v);
}

export const columnLabels: Record<string, string> = {
  name: "Naziv",
  short_name: "Kratki naziv",
  city: "Grad",
  starts_on: "Početak",
  ends_on: "Kraj",
  is_current: "Tekuća",
  is_youth: "Mlađa",
  sort_order: "Redoslijed",
  kind: "Vrsta",
  full_name: "Ime i prezime",
  title: "Naslov",
  year: "Godina",
  status: "Status",
  tier: "Razina",
  active: "Aktivan",
};
