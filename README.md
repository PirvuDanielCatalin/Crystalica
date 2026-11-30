<p align="center">
  <img src="src/assets/logo.png" alt="Crystalica Logo" width="120" height="120" />
</p>

<h1 align="center">Crystalica</h1>

<p align="center">
  <strong>Enciclopedia ta personală de cristale</strong> — un site static construit cu <strong>Astro</strong> și deployat pe <strong>Cloudflare Pages</strong>.
</p>

<p align="center">
  <a href="https://crystalica.pages.dev">
    <img alt="Live Demo" src="https://img.shields.io/badge/demo-crystalica.pages.dev-3d9b91?style=for-the-badge" />
  </a>
  <img alt="Node" src="https://img.shields.io/badge/Node-24+-3d9b91?style=for-the-badge&logo=node.js" />
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7-3d9b91?style=for-the-badge&logo=astro" />
  <img alt="Tests" src="https://img.shields.io/badge/tests-passing-3d9b91?style=for-the-badge&logo=vitest" />
</p>

---

## ✨ Prezentare

**Crystalica** este o enciclopedie digitală interactivă a cristalelor, concepută pentru a fi atât informativă, cât și plăcută de explorat. Fiecare cristal din colecție are o pagină detaliată cu:

- **Proprietăți energetice** — chakre, semne zodiacale, elemente, planete asociate
- **Istorie & Folclor** — legende, folosințe tradiționale, anecdote culturale
- **Vindecare & Folosințe practice** — meditație, bijuterii, elixire, grădinărit
- **Îngrijire & Combinații** — curățare, încărcare, cristale complementare

Toate datele sunt scrise în română și structurate prin **Astro Content Collections** pentru tipare sigură și validare la build.

---

## 🎮 Funcționalități Noi: Jocuri Educaționale

Învață despre cristale **jucând**! Toate întrebările și indiciile provin din datele reale ale cristalelor din enciclopedie.

| Joc | Descriere | Dificultăți |
|-----|-----------|-------------|
| **🧪 Test Grilă** | Răspunde la întrebări la alegere despre formule chimice, durități, culori, chakre, zodiac, proprietăți, rarități, origini | Ușor (10) · Mediu (15) · Greu (20) |
| **🔤 Rebus** | Ghicește cristalele din indicii pentru a descoperi cuvântul ascuns (acrostic) | 8-10 rânduri · 11-13 · 14-15 |
| **🧩 Integrame** | Recompune mozaicul de culori al cristalelor, celulă cu celulă | 10×10 · 15×20 · 20×30 |

Accesează-le la **`/jocuri`** — functioanează atât autentificat, cât și ca vizitator.

---

## 🛠 Funcționalități Principale

- **284 de pagini de cristale** — secțiuni complete (Istorie, Vindecare, Folosințe, Îngrijire, Combinații)
- **Design Natural/Organic** — palette de culori pământ, tipografie elegantă (Cormorant Garamond, DM Sans, Playfair Display)
- **SEO optimizat** — meta tags, Open Graph, Twitter Cards, JSON-LD structured data
- **RSS feed** — `rss.xml` pentru notificare cristale noi
- **Sitemap** — generat automat
- **Responsive** — layout adaptabil mobile, tablet, desktop
- **Lazy loading** imagini WebP via `astro:assets` (~10× reducere mărime)
- **Pagini de profil** (`/@[username]`) — buton de urmărire, tab-uri Comunitate/Configurație, contoruri portofoliu/listă de dorințe/urmărite/urmăritori
- **Chatbot Botpress** — widget flotant, disponibil pe toate paginile
- **Buton scroll-to-top** — pe pagina `/cristale`, poziționat stânga
- **Autentificare Clerk** — modal Sign In/Up, profil utilizator, securitate (schimbare parolă)

---

## 📦 Tech Stack

| Tehnologie | Utilizare |
|------------|-----------|
| [Astro 7](https://astro.build) | Framework static, content collections, island-uri React |
| [Cloudflare Pages](https://pages.cloudflare.com) | Hosting + CDN + Workers |
| [Content Collections](https://docs.astro.build/en/guides/content-collections/) | Tipare sigură pentru cristale (Zod) |
| [MDX](https://mdxjs.com) | Conținut rich cu componente |
| [Tailwind CSS v4](https://tailwindcss.com) | Styling utility-first, design tokens CSS |
| [Clerk](https://clerk.com) | Autentificare și gestionare utilizatori |
| [Botpress](https://botpress.com) | Chatbot integrat |
| [Vitest](https://vitest.dev) | Unit tests |
| [Playwright](https://playwright.dev) | E2E tests |
| [Sharp](https://sharp.pixelplumbing.com) | Optimizare imagini (logo → favicon, WebP) |

---

## 🚀 Construire & Rulare

```bash
# Instalează dependențe
npm install

# Dezvoltare local (server pe http://localhost:4321)
npm run dev

# Build production (generează dist/client/ + _worker.js)
npm run build

# Preview build local
npm run preview

# Preview în runtime-ul Cloudflare Pages (wrangler)
npm run preview:pages
```

### Teste

```bash
# Unit tests (Vitest)
npm run test:unit

# Unit tests în watch mode
npm run test:unit:watch

# E2E tests (Playwright)
# Local și în CI: autentificarea Clerk rulează automat (cont @test), apoi toate testele.
# CI are nevoie de secretele GitHub PUBLIC_CLERK_PUBLISHABLE_KEY (build) și CLERK_SECRET_KEY (runtime).
npm run test:playwright

# Toate testele (unit + E2E)
npm run test:all
```

### CI

Workflow-ul `.github/workflows/ci.yml` rulează:

- **Test** — unit tests, build și Playwright, cu secretele GitHub `PUBLIC_CLERK_PUBLISHABLE_KEY` și `CLERK_SECRET_KEY`.
- **Semgrep OSS** — analiză statică pe pull request.
- **Trivy Config** — scanare IaC (Dockerfile, workflow-uri) pe pull request.
- **Trivy Filesystem** — scanare dependențe și sistem de fișiere pe pull request.
- **Trivy Image** — build Docker și scanare a imaginii containerului pe pull request.
- **CodeQL** — acoperit de GitHub default setup, nu de workflow.

---

## 🐳 Rulare Locală în Docker

Imaginea rulează build-ul de producție prin `wrangler pages dev` (workerd), exact ca în Cloudflare Pages.

```bash
# 1. Pregătește variabilele de mediu
cp .env.example .env
# Completează PUBLIC_CLERK_PUBLISHABLE_KEY și CLERK_SECRET_KEY în .env

# 2. Build + rulare
docker compose up --build
```

Site-ul este disponibil la `http://localhost:4321` (portul se poate schimba cu `APP_PORT` în `.env`).

**Notă:** `PUBLIC_CLERK_PUBLISHABLE_KEY` este **necesară la build** (se inline-uiește în bundle), în timp ce `CLERK_SECRET_KEY` e secret de runtime (fără ea, rutele `/@[username]` nu pot interoga Clerk).

### Release (GHCR)

La fiecare push pe `main`, CI-ul creează automat un tag semver și publică imaginea Docker în `ghcr.io/pirvudanielcatalin/crystalica`.

1. Bump-uiește `major` sau `minor` în `VERSION.json` (major/minor → `.0`, doar commit pe main → patch+1).
2. Comite și push-uiește pe `main` — workflow-ul creează tag-ul git `v{major}.{minor}.{patch}` și publică imaginea cu tagurile `X.Y.Z`, `X.Y`, `X` și `latest`.

---

## ☁️ Deploy pe Cloudflare Pages

1. Conectează repository-ul GitHub la [Cloudflare Pages](https://dash.cloudflare.com/pages).
2. Selectează repo-ul `Crystalica`.
3. Setări build:
   - **Framework preset**: Astro
   - **Build command**: `npm run build`
   - **Build output directory**: `dist/client`
4. Adaugă variabilele de mediu `PUBLIC_CLERK_PUBLISHABLE_KEY` și `CLERK_SECRET_KEY` (secret).
5. Publică.

Site-ul va fi disponibil la `https://crystalica.pages.dev` (sau domeniul custom configurat).

---

## 📁 Structură Proiect

```
src/
├── assets/
│   └── logo.png              # Sursă logo (generă favicon la build)
├── content/
│   ├── crystals/             # 284 fișiere MDX (unul per cristal)
│   └── config.ts             # Schema Content Collection (Zod)
├── components/
│   ├── crystal/              # CrystalHeader, CrystalSidebar, CrystalTabs
│   ├── games/                # QuizGame, RebusGame, IntegrameGame (React)
│   ├── home/                 # Hero, FeaturedCrystals, CategoriesSection, IntroSection
│   ├── layout/               # Header (cu link Jocuri), Footer
│   └── collections/          # CollectionsController, CrystalActions
├── layouts/
│   ├── BaseLayout.astro      # Root layout + SEO + chatbot Botpress
│   └── CrystalLayout.astro   # Layout detaliu cristal
├── lib/
│   └── games/                # Logică jocuri: types, crystal-data, generators
├── pages/
│   ├── index.astro           # Homepage
│   ├── cristale/
│   │   ├── index.astro       # Lista toate cristalele (scroll-to-top stânga)
│   │   └── [slug].astro      # Detaliu cristal (dynamic)
│   ├── jocuri/
│   │   ├── index.astro       # Pagina principală jocuri (3 carduri)
│   │   ├── quiz.astro        # Test Grilă
│   │   ├── rebus.astro       # Rebus
│   │   └── integrame.astro   # Integrame
│   ├── 404.astro             # Pagina 404
│   ├── @[username].astro     # Profil utilizator (SSR, Clerk)
│   └── rss.xml.ts            # Feed RSS
├── scripts/
│   └── copy-assets-to-public.mjs  # Prebuild: copiază assets + generează favicon
├── styles/
│   ├── tokens.css            # Design tokens (culori, spacing, type)
│   └── global.css            # Reset + componente
└── utils/
    └── clerk-server.ts       # Clerk API cu caching (60s TTL) + batching
```

---

## 🧪 Teste

Toate testele se rulează cu:

```bash
npm run test:all   # unit + e2e
```

### Unit Tests (Vitest) — `tests/unit/`
- **Header** — link "Jocuri" în navbar
- **Crystal Data Service** — `getAllCrystals()`, `getRandomCrystals(seed)` determinist
- **Quiz Generator** — 8 tipuri întrebări, 4 opțiuni, 1 corectă, difficulties 10/15/20
- **Rebus Generator** — acrostic, 8-15 rânduri, indicii din date cristal
- **Integrame Generator** — grid 10×10 → 20×30, culori din cristale, pattern-uri

### E2E Tests (Playwright) — `tests/playwright/`
- Homepage, listare cristale, detaliu cristal, navigare A-Z, scroll-to-top
- Profiluri (autentificat/neautentificat) — urmărire, tab-uri, acțiuni, contoruri
- **Jocuri** — pagină index, navigare quiz/rebus/integrame, selectori dificultate
- 404, RSS, Botpress pe toate paginile

Rezultatele testelor (`test-results/`, `playwright-report/`) și starea de autentificare (`tests/playwright/.auth/`) nu sunt incluse în Git (sunt în `.gitignore`).

---

## 🔮 Extensibilitate Viitoare

Proiectul este construit pentru a suporta creșteri viitoare:
- **Forum** — prin adăugarea unor pagini dinamice cu Cloudflare D1 (database) sau integrare third-party
- **Autentificare alternativă** — Lucia Auth pe Cloudflare Workers
- **CV Cristal** — profil personal bazat pe cristalele posesate de utilizator
- **Mai multe jocuri** — arhitectură modulară în `src/lib/games/`

---

## 📄 Licență

© 2026 Crystalica. Toate drepturile rezervate.