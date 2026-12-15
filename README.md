# KAU Eats

**Your campus. Your cravings.** — *Good food. Great campus days.*

KAU Eats is a bilingual (English / Arabic) campus dining discovery guide for female students and faculty on the female campus of King Abdulaziz University, Jeddah. It brings the campus's food trucks, cafeterias and cafés into one searchable place with menus, prices, locations, favourites, reviews, price comparison and weather-based suggestions.

> KAU Eats is an **independent student project** for CPIT-405 (Web Applications). It is not affiliated with or endorsed by King Abdulaziz University. It is a discovery guide, **not** an ordering, payment, delivery or reservation service.

---

## Contents

1. [Problem, solution and audience](#problem-solution-and-audience)
2. [Features](#features)
3. [Screenshots](#screenshots)
4. [Technology stack](#technology-stack)
5. [Project structure](#project-structure)
6. [Quick start (preview mode)](#quick-start-preview-mode)
7. [Firebase setup](#firebase-setup)
8. [Weather API setup](#weather-api-setup)
9. [Environment variables](#environment-variables)
10. [Creating the first administrator](#creating-the-first-administrator)
11. [Importing campus data](#importing-campus-data)
12. [Testing](#testing)
13. [Deployment (Vercel)](#deployment-vercel)
14. [Known limitations](#known-limitations)
15. [Team](#team)
16. [Attribution](#attribution)
17. [Course requirement checklist](#course-requirement-checklist)

---

## Problem, solution and audience

**Problem.** Students on the female campus have no single place to find out which food trucks, cafeterias and cafés exist, what they sell, what things cost and where they are. Today that means walking between buildings or asking friends.

**Solution.** A responsive web app where students can search any craving (in English or Arabic), see every place that sells it with prices, compare similar items, find food near their building, read and write reviews, save favourites across devices, and report outdated information. Administrators maintain the data from a dashboard, without touching code.

**Audience.** Female students and faculty at the KAU female campus in Jeddah.

**Course framing.** CPIT-405's brief asks for a tourism- or entertainment-related app. KAU Eats is framed as a **local points-of-interest and dining discovery guide** for the campus. This framing is **subject to instructor approval**.

## Features

| Area | What it does |
|---|---|
| Search | Client-side bilingual search over places, products, aliases, categories, buildings and zones. Arabic letter normalisation (أ/إ/آ→ا, ة→ه, ى→ي, diacritics), debounced autocomplete grouped into Places / Products / Categories / Locations, keyboard navigation, and recent searches (pick, remove one, clear all). |
| Explore | All / Places / Products modes. Category, zone and building filters. Sorting by A–Z, price (numeric product price; the minimum known menu price for places, labelled as such) and popularity (how many users saved the item). Filters live in the URL, so results can be shared. |
| Place details | Searchable digital menu grouped by category, original menu photos in a zoomable multi-image viewer, a Leaflet/OpenStreetMap map that only appears for **verified** coordinates, written directions, a ratings distribution and reviews, and a "Suggest an update" button. |
| Favourites | Places and individual products, stored in Firestore at `users/{uid}/favorites/{type_id}` (deterministic IDs, so no duplicates). A real-time listener keeps heart buttons in sync across pages and devices. Guests are sent to log in, and the favourite they tried to save is added right after. |
| Price comparison | Compare up to 6 items (saved locally). Sort by price, highlight the lowest known price, warn when sizes or product types differ, and suggest similar items from the same comparison group. |
| Near my building | Pick a building (no GPS tracking). Results are grouped by same building → same zone → elsewhere. Straight-line distance appears only when verified coordinates exist, and there are never walking times. |
| Weather | OpenWeatherMap current weather for Jeddah through a serverless proxy (the key stays on the server). Results are cached for 15 minutes and marked as live or cached. Hot (≥30 °C) suggests cold drinks, mild (22–30 °C) suggests snacks and drinks, cool (<22 °C) suggests hot drinks, all linked to real products. If the weather fails, the rest of the site keeps working. |
| Reviews | 1–5 stars plus an optional comment (≤1000 characters). One review per user per place (ID `uid_placeId`), which users can edit or delete. Averages use published reviews only. Admins can hide, restore or delete. |
| Suggestions | Users report incorrect prices, hours, locations and so on, with an optional photo. Each report has a status (Pending → Under review → Approved / Rejected) and admin notes, and users can see it on their profile. Approval **never** changes data automatically. |
| Accounts | Firebase Auth email/password: register (role is always `user`), login with Remember me, password reset, logout, edit display name, and verified email change with re-authentication. |
| Admin | Dashboard stats, plus management of places, buildings, menus/products (prices, availability, comparison groups, aliases), image uploads (validation, preview, progress, replacement, cleanup), users (with role changes through a Cloud Function), reviews and suggestions. Every admin table is searchable, filterable and paginated. |
| UI | Light/dark theme and EN/AR with full RTL. Both choices persist, cover every page including admin, and are applied before first paint. Responsive from 375 px to 1440 px+. Includes skeletons, empty/error states, toasts, accessible dialogs and reduced-motion support. |

## Screenshots

Replace these placeholders with real screenshots once the team's data is loaded:

| Home | Explore | Place details | Admin |
|---|---|---|---|
| `docs/screenshots/home.png` | `docs/screenshots/explore.png` | `docs/screenshots/place.png` | `docs/screenshots/admin.png` |

## Technology stack

- **Frontend:** React 19, Vite 8, JavaScript/JSX, React Router 7, React Context + Hooks, plain CSS3 with custom properties, lucide-react icons, i18next + react-i18next
- **Backend:** Firebase Authentication, Cloud Firestore, Firebase Storage, Security Rules, Cloud Functions (optional, for popularity counts and role changes)
- **External API:** OpenWeatherMap Current Weather, called with `fetch` through `/api/weather`
- **Map:** Leaflet with OpenStreetMap tiles, loaded only on pages that need it
- **Tooling:** ESLint 10, Vitest, @firebase/rules-unit-testing, Firebase Emulator Suite, npm
- **Hosting:** Vercel (static SPA + serverless function)

## Project structure

```text
kau-eats/
├── api/                    # Vercel serverless function: weather proxy
│   ├── weather.js
│   └── _weatherCore.js     # shared with the Vite dev middleware
├── data/                   # import templates (JSON + CSV)
├── docs/                   # testing checklist, traceability, demo outline
├── functions/              # Cloud Functions: popularity counter, setUserRole
├── public/                 # favicon, hero illustration, demo placeholder images
├── scripts/                # set-admin.js, import-data.js (Admin SDK, server-side only)
├── src/
│   ├── components/{common,layout,places,products,search,reviews,weather,admin}/
│   ├── context/            # Theme, Language, Toast, Auth, Data, Favorites, Compare
│   ├── data/demo-seed.json # 12 FICTIONAL demo places (5 trucks, 3 cafeterias, 4 cafés)
│   ├── hooks/              # useDebounce, useWeather, useRecentSearches, useDocumentTitle
│   ├── i18n/ + locales/    # en.json, ar.json
│   ├── pages/ + pages/admin/
│   ├── routes/             # ProtectedRoute, AdminRoute
│   ├── services/           # firebase, auth, places, products, favorites, reviews, suggestions, storage, users, stats, weather
│   ├── styles/index.css    # design system (light + dark tokens, RTL-safe)
│   └── utils/              # normalize, search, sorting, geo, weather, validation, format…
├── tests/unit/             # Vitest unit tests
├── tests/rules/            # Firestore + Storage security-rules tests (emulator)
├── firestore.rules  firestore.indexes.json  storage.rules  firebase.json
├── vercel.json  .env.example  eslint.config.js  vite.config.js
```

## Quick start (preview mode)

Requires **Node.js 20+** and npm.

```bash
git clone <your-repo-url> kau-eats
cd kau-eats
npm install
npm run dev          # http://localhost:5173
```

Without a `.env` file the app runs in **read-only preview mode**. It shows the bundled fictional dataset with a visible banner, and sign-in and every write are disabled. Nothing is simulated or saved. Set up Firebase (below) to enable everything.

Useful scripts:

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server (includes the `/api/weather` proxy) |
| `npm run build` / `npm run preview` | Production build / serve the build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests |
| `npm run test:rules` | Security-rules tests in the Firebase emulator (needs Java) |
| `npm run emulators` | Start the local Firebase emulators |
| `npm run seed:demo` | Import the fictional demo dataset into Firestore |
| `npm run import:data -- data/real.json --clear-demo` | Import verified data and remove demo data |
| `npm run set-admin -- user@example.com` | Grant admin (Admin SDK) |

## Firebase setup

1. Create a project at <https://console.firebase.google.com>.
2. **Authentication** → Sign-in method → enable **Email/Password**.
3. **Firestore Database** → create the database in production mode, in a region near Saudi Arabia (for example `me-central2` if offered, otherwise `europe-west`).
4. **Storage** → Get started. (New projects may need the Blaze plan for Storage. Check the current Firebase pricing page.)
5. **Project settings → Your apps → Web app**: register an app and copy its config into `.env` (see below).
6. Deploy the rules and indexes:
   ```bash
   npm install -g firebase-tools     # or use: npx firebase
   firebase login
   firebase use --add                # choose your project
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
7. *(Optional, Blaze plan)* Deploy the Cloud Functions that power **Most popular** sorting and the **Make admin** button:
   ```bash
   cd functions && npm install && cd ..
   firebase deploy --only functions
   ```
   Without functions the app still works. Popularity counts stay at 0, and roles are assigned with `scripts/set-admin.js`.
8. **Authentication → Settings → Authorized domains**: add your deployment domain (for example `kau-eats.vercel.app`).

### Data model (Firestore)

| Collection | Notes |
|---|---|
| `users/{uid}` | `uid, displayName, email, role, createdAt, updatedAt`. `role` is display-only; authority comes from the `admin` custom claim. |
| `users/{uid}/favorites/{itemType_itemId}` | `itemId, itemType ('place'/'product'), createdAt` |
| `places/{id}` | bilingual names/descriptions/directions/landmarks, `category` (`foodTruck`/`cafeteria`/`cafe`), building, zone, floor, `latitude/longitude` + `coordinatesVerified`, images, `menuImageUrls[]`, `openingHours`, `operatingStatus`, `isFeatured`, `isPublished`, `isArchived`, `isDemo`, `lastMenuUpdatedAt`, timestamps |
| `products/{id}` | `placeId`, bilingual names, `category`, `comparisonGroup`, `searchAliases[]`, `price` (number, or **null when unknown**), `currency: 'SAR'`, `size`, `imageUrl`, `availability`, `isPublished`, `isArchived`, `isDemo`, timestamps |
| `buildings/{id}` | bilingual names, `buildingNumber`, `zone`, optional coordinates |
| `reviews/{uid_placeId}` | `userId, placeId, displayName, rating, comment, moderationStatus ('published'/'hidden')`, timestamps |
| `suggestions/{id}` | `userId, userDisplayName, placeId, productId, correctionType, description, supportingImageUrl, status, adminNotes, reviewedBy`, timestamps |
| `stats/{itemType_itemId}` | `favoriteCount`. Written only by Cloud Functions. |

**Deletion and archiving.** Archiving a place unpublishes it and its products but keeps reviews and references, and it can be restored. A place can be hard-deleted only once it has no products. Replaced or removed images are deleted from Storage.

## Weather API setup

1. Create a free key at <https://openweathermap.org/api> (new keys can take up to about 2 hours to activate).
2. Put it in `.env` as `OPENWEATHER_API_KEY=...`. There is **no `VITE_` prefix**, so it is never bundled into the browser.
3. `npm run dev` serves `/api/weather` through a Vite middleware. On Vercel, `api/weather.js` does the same and is edge-cached for 15 minutes.
4. The browser also caches results for 15 minutes in localStorage and labels them **Live** or **cached**.

## Environment variables

Copy `.env.example` to `.env` (which is git-ignored) and fill in:

| Variable | Where | Notes |
|---|---|---|
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` | client | Public Firebase web identifiers; security comes from the rules |
| `VITE_FIREBASE_FUNCTIONS_REGION` | client | Default `us-central1` |
| `VITE_USE_FIREBASE_EMULATORS` | client | `true` to use local emulators |
| `OPENWEATHER_API_KEY` | **server only** | Read by the weather proxy |
| `GOOGLE_APPLICATION_CREDENTIALS` | **scripts only** | Path to a service-account JSON. **Never commit it.** |

## Creating the first administrator

Admin rights come from the Firebase Auth **custom claim** `admin: true`. Only the Admin SDK can set it, so users can never grant it to themselves.

1. Register normally in the app with the admin's email.
2. In Firebase Console → Project settings → Service accounts → **Generate new private key**. Save it as `service-account.json` in the project root. It is git-ignored; never share it.
3. Run:
   ```bash
   GOOGLE_APPLICATION_CREDENTIALS=./service-account.json npm run set-admin -- admin@example.com
   ```
4. The admin logs out and back in, and the **Admin Dashboard** link appears. Further admins can be promoted from **Manage users** (needs Functions) or with the same script (`--revoke` to remove).

## Importing campus data

The team is collecting real information for about 12 places (5 food trucks, 3 cafeterias, 4 cafés).

1. Copy `data/import-template.json` (nested places → products) or `data/import-template.csv` (one row per product) and fill it with **verified** data:
   - Use `null` / blank for anything unknown. **Never write 0 for an unknown price.**
   - Only set `latitude`/`longitude` and `coordinatesVerified: true` for coordinates checked on campus.
   - Put photos in `public/images/...` and reference them as `/images/...`, or upload them later from the admin dashboard.
   - Fill in `verifiedAt` (YYYY-MM-DD). It becomes the place's "menu updated" date.
2. Check it without writing anything:
   ```bash
   GOOGLE_APPLICATION_CREDENTIALS=./service-account.json node scripts/import-data.js data/real.json --dry-run
   ```
3. Import it and remove the fictional demo data in one step:
   ```bash
   GOOGLE_APPLICATION_CREDENTIALS=./service-account.json npm run import:data -- data/real.json --clear-demo
   ```

IDs come from the file, so re-running the import updates documents instead of duplicating them. Demo records are flagged `isDemo: true`, labelled in the UI, and are what `--clear-demo` removes. The demo seed in `src/data/demo-seed.json` is **entirely fictional**: names, prices, hours and buildings are invented, and it has no coordinates.

## Testing

```bash
npm run lint          # ESLint (React Hooks rules included)
npm test              # 43 unit tests: search, Arabic normalisation, sorting, weather logic,
                      # weather caching/failure, validation, i18n key parity, import, comparison
npm run test:rules    # Firestore + Storage rules tests (needs Java 21+ and the emulator download)
```

See [`docs/TESTING.md`](docs/TESTING.md) for the full manual test checklist, with a column to record results.

## Deployment (Vercel)

1. Push the repository to GitHub.
2. In Vercel: **New Project → Import** the repo. The framework is detected as Vite, the build command is `npm run build` and the output folder is `dist` (all set in `vercel.json`).
3. Add all `VITE_FIREBASE_*` variables and `OPENWEATHER_API_KEY` under **Settings → Environment Variables**.
4. Deploy. `vercel.json` rewrites every non-`/api` path to `index.html`, so deep links like `/places/abc` or `/admin/menus` work on refresh.
5. Add the Vercel domain to Firebase **Authorized domains**.
6. Deploy the rules (and optionally the functions) from your machine:
   `firebase deploy --only firestore:rules,firestore:indexes,storage`.

> This repository has **not** been deployed by the author of this README. Record the live URL here once the team has deployed and verified it: `https://…`

## Known limitations

- **Demo data only until the team imports real data.** The 12 seed places are fictional; no real KAU businesses, prices, hours or coordinates are included.
- **Campus zones are placeholders** (`Zone 1–4` in `src/utils/constants.js`). Rename them once the team agrees on how to divide the campus.
- **Hero and placeholder images are original illustrations**, not photographs. Add a licensed food photo at `public/images/hero.jpg` and update `HERO_IMAGE` in `src/pages/Home.jsx`.
- **Popularity sorting and in-app role changes need Cloud Functions** (Blaze plan). Without them, popularity is 0 everywhere and roles are set with the script.
- **Search is client-side.** It is ideal for a small dataset (it loads the published dataset once). Hundreds of places would need a search service.
- **Rating averages are computed in the browser** from published reviews, which are public. That is fine at this scale, and clients cannot tamper with an aggregate.
- **Opening status is entered manually** by admins. There is no live open/closed calculation.
- **The weather icon** is loaded from `openweathermap.org`.
- **Fonts** load from Google Fonts. If blocked, the app falls back to system fonts.

## Team

| Member | Role | Contributions |
|---|---|---|
| *Name (placeholder)* | Project Manager | *to be filled by the team* |
| *Name (placeholder)* | Frontend Developer | *to be filled by the team* |
| *Name (placeholder)* | Backend Developer | *to be filled by the team* |

## Attribution

- Map tiles and data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, rendered with [Leaflet](https://leafletjs.com).
- Weather data by [OpenWeatherMap](https://openweathermap.org).
- Icons: [Lucide](https://lucide.dev) (ISC licence).
- Fonts: Poppins, Inter, Cairo via Google Fonts (SIL Open Font Licence).
- The logo, favicon, hero illustration and demo placeholder images are original SVG artwork made for this project. The official KAU emblem is **not** used.

## Course requirement checklist

See [`docs/TRACEABILITY.md`](docs/TRACEABILITY.md) for the full mapping. In short:

- [x] React (latest), React Router, Hooks + Context, CSS3, fetch
- [x] Authentication: register, login, secure password handling (Firebase), sessions, profile management
- [x] Protected routes with redirect and return-to, plus role-based admin access backed by security rules
- [x] External API (OpenWeatherMap) with loading, error and fallback states
- [x] Form validation, loading indicators, error messages, search and filtering, persistence (Firestore + localStorage)
- [x] Modular structure, reusable components, responsive and accessible UI, performance (code splitting, lazy images, debouncing, caching)
- [ ] Live deployed demo: *team to deploy and add the URL*
- [ ] 5–10 min video and in-class presentation: see [`docs/DEMO_OUTLINE.md`](docs/DEMO_OUTLINE.md)
