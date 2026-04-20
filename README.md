# Fitness — Lični tracker

Lični single-user PWA za praćenje treninga, ishrane, vode, koraka, merenja i napretka. Cilj: gubitak masti + rast mišića uz pametan ACL-safe plan.

## Stack

- **React 19 + Vite 7 + TypeScript**
- **Tailwind 4** (Oxide via `@tailwindcss/vite`)
- **Dexie 4** (IndexedDB) + `dexie-react-hooks`
- **TanStack Query v5** + **Zustand 5**
- **Recharts** (grafici)
- **@zxing/browser** (barcode skener)
- **vite-plugin-pwa** (manifest + service worker)
- **Open Food Facts API** + **free-exercise-db** (slike vežbi)

## Pokretanje (lokalno)

```bash
cd ~/Desktop/fitness-app
npm install          # prvi put
npm run dev          # http://localhost:5200
```

Za test na iPhone-u u mreži:
```bash
npm run dev -- --host
```
(Onda otvori `http://<IP-tvog-Maca>:5200` u Safariju na telefonu.)

## Build

```bash
npm run build        # output u dist/
npm run preview      # lokalni preview production build-a
```

## Deploy

Preporuka: **Cloudflare Pages** (besplatno, unlimited bandwidth, HTTPS obavezno za PWA).

### Opcija A — Drag & drop (najbrže)
1. Idi na https://dash.cloudflare.com → Workers & Pages
2. Create → Pages → "Upload assets"
3. Ime projekta: `fitness-app`
4. `npm run build` lokalno
5. Prevuci `dist/` folder

### Opcija B — Wrangler CLI
```bash
npm install -g wrangler
wrangler login
npm run build
wrangler pages deploy dist --project-name=fitness-app
```

### Opcija C — GitHub (privatni repo)
1. Napravi privatni repo na tvom GitHub nalogu
2. `git init && git add . && git commit -m "init"`
3. `git remote add origin <url>` i push
4. Cloudflare Pages → Connect to Git → izaberi repo
5. Build command: `npm run build`, Output: `dist`
6. Svaki push = auto deploy

**Za iOS test:** nakon deploy-a otvori link u Safariju → **Share → Add to Home Screen**. Ikona iz PWA manifest-a se koristi automatski.

## Zašto Home Screen

iOS Safari briše IndexedDB posle 7 dana neaktivnosti za sajtove koji NISU instalirani na home screen. Aplikacija poziva `navigator.storage.persist()`, ali home screen install je dodatna garancija. A2HS overlay se prikaže automatski na prvoj poseti.

## Struktura

```
src/
├── pages/           # Routes (Home, Workout, Food, Progress, Profile, ...)
├── components/
│   ├── ui/          # Button, Input, Card, Sheet, RingProgress, ...
│   ├── layout/      # Layout, BottomNav
│   └── common/      # RequireProfile, AddToHomeScreen, RestTimer
├── db/              # Dexie schema, hooks, export/import
├── lib/
│   ├── plan/        # Workout templates + generator + starting weights
│   ├── exercises/   # Free-exercise-db catalog + mapping
│   ├── food/        # Open Food Facts + recepti
│   ├── formulas.ts  # BMR, TDEE, Navy BF%, klasifikacija
│   └── utils.ts
└── App.tsx          # Router sa lazy-loaded stranicama
```

## Prvi put

1. Pokreni dev server, otvori na telefonu.
2. **Onboarding** — unesi osnovne podatke + cilj.
3. Automatski redirect na **Assessment** — uradi testove (ima stopwatch i skalu; svaki test se može preskočiti).
4. Idi u **Trening** → **Generiši plan** (8 nedelja, 6 dana, ACL-safe).
5. **Home** postaje dashboard sa dnevnim targetima.

## Feature matrica

| Funkcija | Status | Napomena |
|----------|--------|----------|
| Onboarding + macro kalkulator | ✅ | Mifflin-St Jeor + agresivni/umereni deficit |
| Fitness assessment (10 testova) | ✅ | Klasifikacija beginner/intermediate/advanced |
| 8-nedeljni plan generator (PPL ×2) | ✅ | W5 deload, double progression |
| Workout logger + RPE + rest timer | ✅ | Bottom sheet editor |
| Exercise detail (slike, instrukcije) | ✅ | Lazy-load free-exercise-db |
| Food logger (search + manual) | ✅ | Open Food Facts, cache u Dexie |
| Barcode skener | ✅ | ZXing, iOS kamera |
| Water + steps quick-tap | ✅ | +250ml, +1000 koraka |
| Merenja + Navy BF% | ✅ | Sa istorijom |
| Progres grafici | ✅ | Težina, obim, BF% |
| Fotografije (front/bok/leđa) | ✅ | Komprimovano u IndexedDB |
| Recepti (15 brzih visokoproteinskih) | ✅ | Iz research-a, "dodaj u obrok" |
| Export / Import JSON | ✅ | Profile → akcije |
| PWA install + offline | ✅ | Service worker, ikone, manifest |

## Cilj (trenutno u memoriji projekta)

- **8 kg masti do juna 2026** (agresivni plan, korisnik prihvatio rizik)
- Dnevno: **2200 kcal, 240g P, 70g M, 130g UH, 4.5L vode**
- Refeed jednom nedeljno na TDEE (~3400 kcal, viši carbs)
- Kreatin monohidrat 5g/dan bez loading faze
- D3 2000-4000 IU, Omega-3 2-3g EPA+DHA, Magnesium glycinate uveče

## Održavanje

- **Podaci lokalno** u IndexedDB — `Profile → Export JSON` redovno (backup)
- **Redo assessment** svake 4 nedelje (Profil → Ponovi assessment)
- **Reset** briše sve (Profil → Obriši SVE)

## Razvoj

```bash
npm run lint         # ESLint
npm run build        # Type check + production build
```

Type-strict mode aktivan. `noUnusedLocals` i `noUnusedParameters` uključeni.

## Poznata ograničenja

- Barcode skener ne radi u EU PWA van standalone mode-a na iOS 17.4+ (non-issue za SRB)
- Push notifikacije rade samo kada je app instaliran na Home Screen (iOS 16.4+)
- Free-exercise-db je 500KB fetch pri prvoj poseti exercise detail-a — kešuje se
- Exercise mapping između template-a i free-exercise-db je best-effort; neki ID-jevi mogu ne postojati — tada se prikazuju samo osnovni parametri

## Licenca

Lični projekat. Nije javan.
