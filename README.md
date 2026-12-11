# KK Koprivnica – službena web stranica

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · GSAP · Lenis · Supabase · Resend · Vercel

## Pokretanje

```powershell
npm install
copy .env.example .env.local   # pa popuni vrijednosti
npm run dev                    # http://localhost:3000
```

## Skripte

| Naredba             | Opis                       |
| ------------------- | -------------------------- |
| `npm run dev`       | razvojni server            |
| `npm run build`     | produkcijski build         |
| `npm run lint`      | ESLint                     |
| `npm run typecheck` | provjera TypeScript tipova |
| `npm run format`    | Prettier formatiranje      |
| `npm run test:unit` | unit testovi (Node test)   |
| `npm run test:db`   | testovi baze i RLS-a       |

## Pravila sadržaja

- Ne izmišljamo stvarnu povijest, igrače, sponzore ni rezultate.
- Sav primjerni sadržaj nosi oznaku **DEMO** (`is_demo` u bazi) i briše se prije lansiranja.
- Fotografije maloljetnika objavljuju se samo uz zabilježenu privolu roditelja/skrbnika.

## Paleta (iz klupskog grba)

| Token        | Hex     | Upotreba                         |
| ------------ | ------- | -------------------------------- |
| `green-950`  | #0A2219 | tamne pozadine                   |
| `green-900`  | #144430 | sekcije, kartice                 |
| `green-700`  | #007A3D | zeleni tekst na bijelom          |
| `green-500`  | #009B4D | brand zelena (veliki elementi)   |
| `orange-500` | #F18519 | CTA gumbi (tekst `green-950`)    |
| `orange-700` | #B85A06 | narančasti tekst na bijelom      |
| `yellow-400` | #EFE508 | akcenti, samo na tamnoj pozadini |

## Faze

0. Postavljanje ✅ · 1. Dizajn sustav ✅ · 2. Baza ✅ · 3. Javne stranice ✅ · 4. Admin ✅ · 5. Fotografije i privole ✅ · 6. Newsletter i kontakt ✅ · 7. Animacije ✅ · 8. Kvaliteta ✅ · 9. Produkcija

## Podaci na javnim stranicama

- Svi upiti su u `src/lib/data/` i keširani su (`"use cache"` + `cacheLife` + `cacheTag`).
  Admin nakon spremanja poziva `updateTag(tags.x)` pa se stranica odmah osvježi.
- Javne stranice čitaju bazu isključivo anonimnim ključem; RLS određuje što je javno.
- Igrači se čitaju samo iz maskiranih view-ova (`public_players`, `public_roster`):
  maloljetnici imaju samo inicijal prezimena, bez biografije i zasebnog profila.

## Admin (`/admin`)

- Prijava e-mailom i lozinkom (Supabase Auth). `src/proxy.ts` osvježava sesiju i šalje
  neprijavljene na `/admin/prijava`; admin stranice imaju `noindex` i `no-store`.
- Uloge: **administrator** (sve + korisnici i podaci kluba), **urednik** (sav sadržaj),
  **fotograf** (galerije). Svaka Server Action sama provjerava ulogu, a RLS u bazi
  je druga linija obrane.
- Novi korisnik: Supabase → Authentication → Add user (Auto Confirm), zatim mu administrator
  u `/admin/korisnici` dodijeli ulogu. Prvog administratora postavite SQL-om:
  `update profiles set role = 'admin' where id = (select id from auth.users where email = '…');`
- Igrač s datumom rođenja mlađim od 18 godina automatski se sprema kao maloljetnik.
- Datumi u formama su po zagrebačkom vremenu (ispravno i kod prijelaza na ljetno vrijeme).

## Fotografije i privole

- Slike se obrađuju u pregledniku prije slanja: smanjenje, uklanjanje EXIF/GPS metapodataka,
  spremanje kao WebP (Safari: JPEG). Šalju se izravno u Supabase Storage; server prima samo putanju.
- Bucket `media` je javan; `private` nije. Fotografije galerije označene „maloljetnici” čekaju
  u `private/pending/` dok urednik ne potvrdi privolu, tek tada prelaze u `media/galerije/`.
  Povlačenje privole vraća ih u privatni dio.
- Igrač: panel „Privola i fotografija” (samo urednici). Maloljetnik dobiva fotografiju tek uz
  privolu „Dana” s datumom i imenom roditelja; povlačenjem privole fotografija se briše.
  Dokument privole (PDF/slika) čuva se u `private/privole/<igrač>/` i otvara privremenom poveznicom.
- Naslovne slike vijesti/momčadi, logotipi sponzora i slike povijesti traže potvrdu da za
  maloljetnike na slici postoji privola (logotipi ne).
- Brisanjem zapisa brišu se i njegove datoteke. Fotografije ljudi CDN čuva najviše 5 minuta.

## Newsletter i kontakt

- **Newsletter** (podnožje): dvostruka potvrda. Prijava šalje e-poruku s poveznicom
  `/newsletter/potvrda`; potvrda i odjava traže klik na gumb (programi za e-poštu sami
  otvaraju poveznice). Odjava jednim klikom: `POST /api/newsletter/odjava?token=…`
  (zaglavlje List-Unsubscribe-Post). Odgovor je uvijek isti, pa se ne može saznati tko je prijavljen.
- **Kontakt** (`/kontakt`): poruke se spremaju u bazu i vide u `/admin/poruke`; ako je
  postavljen `CONTACT_INBOX`, klub dobije i e-poruku (odgovor ide izravno pošiljatelju).
- Zaštita od spama bez kolačića: skriveno polje, najkraće vrijeme ispunjavanja i ograničenje
  učestalosti (po adresi i ukupno). Posjetitelj ne može sam upisivati u te tablice – upisuje
  samo server (service ključ) nakon provjera.
- `/admin/newsletter`: pregled, izvoz potvrđenih (CSV), brisanje adrese i čišćenje
  nepotvrđenih (administrator).
- **E-pošta (Resend):** `RESEND_API_KEY`, `EMAIL_FROM` (adresa na domeni potvrđenoj u
  Resendu), `CONTACT_INBOX`, a `NEXT_PUBLIC_SITE_URL` mora biti prava adresa stranice
  (poveznice u e-porukama). Bez ključa se u razvoju e-poruka ispiše u konzolu servera, a u
  produkciji se prijava na newsletter odbije s porukom.

## Animacije

- Naslovni blokovi ulaze čistim CSS-om (kreću s prvim iscrtavanjem, bez čekanja JS-a);
  linije terena se iscrtaju, pozadina ima laganu paralaksu vezanu uz skrolanje.
- Sadržaj niže na stranici pojavljuje se pri skrolanju (`Reveal`, GSAP); ono što je već
  vidljivo pri učitavanju se ne skriva, pa nema treptanja. Brojke omjera se odbroje
  (`CountUp`; čitač ekrana čita samo konačnu vrijednost).
- Prijelazi stranica: React `<ViewTransition>` u `(public)/template.tsx`; naslovna slika vijesti
  "preleti" s kartice na članak. Preglednici bez podrške jednostavno ne animiraju.
- Uz postavku sustava „smanji kretanje” nema nijedne animacije ni glatkog skrolanja.

## Kvaliteta (faza 8)

- **Pristupačnost:** sve javne i admin stranice provjerene alatom axe (WCAG 2.2 AA) – bez
  nalaza. `orange-700` je zatamnjen na #a85205 da sitan tekst ima 4,5:1 i na sivoj podlozi.
- **SEO:** `sitemap.xml` (bez maloljetnika, admina i newslettera), `robots.txt`, Open Graph
  slika i ikone generirani kodom (`opengraph-image.tsx`, `apple-icon.tsx`), `manifest`,
  strukturirani podaci (SportsOrganization na početnoj, NewsArticle na vijestima).
- **Brzina:** unaprijed se učitavaju samo naslovni fontovi; najveći element na ekranu animira
  se samo pomakom (vidljiv od prvog iscrtavanja). Lighthouse lokalno: pristupačnost, najbolje
  prakse i SEO 100.
- **Sigurnosna zaglavlja** (`next.config.ts`): zabrana umetanja u tuđi okvir, nosniff,
  Referrer-Policy, Permissions-Policy.

## Alati za rast kluba

- **Upiši dijete** (`/upisi`): obrazac za roditelje (ime roditelja, kontakt, dobna skupina –
  bez podataka o djetetu). Upiti stižu u admin → Poruke → Upisi i na `CONTACT_INBOX`. Termine
  treninga klub upisuje u admin → Postavke. Gumb „Upiši dijete” je u zaglavlju i na početnoj.
- **Slika za društvene mreže**: na uređivanju utakmice u adminu – slika rezultata (završena
  utakmica) ili najave (zakazana), 1080 × 1350, spremna za Instagram i Facebook
  (`src/lib/social/match-image.tsx`, font Barlow Condensed pod licencom OFL).
- **Statistika posjeta**: Vercel Web Analytics, bez kolačića; admin i parametri adresa se ne
  bilježe. Uključuje se u Vercelu (projekt → Analytics → Enable).
