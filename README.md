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

0. Postavljanje ✅ · 1. Dizajn sustav ✅ · 2. Baza ✅ · 3. Javne stranice ✅ · 4. Admin · 5. Fotografije i privole · 6. Newsletter i kontakt · 7. Animacije · 8. Kvaliteta · 9. Produkcija

## Podaci na javnim stranicama

- Svi upiti su u `src/lib/data/` i keširani su (`"use cache"` + `cacheLife` + `cacheTag`).
  Admin nakon spremanja poziva `updateTag(tags.x)` pa se stranica odmah osvježi.
- Javne stranice čitaju bazu isključivo anonimnim ključem; RLS određuje što je javno.
- Igrači se čitaju samo iz maskiranih view-ova (`public_players`, `public_roster`):
  maloljetnici imaju samo inicijal prezimena, bez biografije i zasebnog profila.
