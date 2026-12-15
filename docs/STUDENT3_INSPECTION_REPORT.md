# Student 3 — Inspection Report (KAU Eats V3 → V4)

Date: 2026-12-14

## 1. What already exists
- React 19 + Vite 8 SPA, React Router 7, i18next (EN/AR + RTL), Leaflet map, Vitest, ESLint.
- Firebase: Auth (email/password), Firestore (places, products, buildings, reviews, suggestions, users/favorites, stats), Security Rules, optional Cloud Functions, Storage service + rules.
- Admin Dashboard: Places (+ Buildings panel), Menus/Products, Reviews, Suggestions, Users.
- Import script `scripts/import-data.js` (Admin SDK) + `data/import-template.json` / `.csv`.
- Fictional demo dataset `src/data/demo-seed.json` (12 places / 66 products / 5 buildings, all `isDemo: true`, all IDs start with `demo-`).

## 2. What is working (tested here)
| Check | Result |
|---|---|
| `npm ci` | OK |
| `npm run build` | OK |
| `npm test` | 43/43 passed (45/45 after Student 3 test) |
| `npm run lint` | OK, no errors |

## 3. What is incomplete / risky
- **Firebase Storage cannot be used on the Spark plan.** The bucket is `*.firebasestorage.app`; Firebase requires Blaze for any Cloud Storage access (API calls return 402/403 on Spark). So every Admin Dashboard image upload, and the photo upload in "Suggest an update", will fail on the free plan.
- `ZONES` in `src/utils/constants.js` are generic placeholders (Zone 1–4).
- No real buildings, places or products yet; only the fictional demo set.
- The received ZIP contains `.env`, `.git/`, `.DS_Store` and `__MACOSX/` — these must not go into V4.
- The extracted folder is named `KAU-Eats-V2-Firebase` although the archive is V3.

## 4. How places are stored
`places/{placeId}` — every field must be present (rules use `keys().hasOnly`). Category ∈ `foodTruck | cafeteria | cafe`. Unknown values are `null`; `operatingStatus` defaults to `unknown`. `openingHours` is free text. Coordinates are only shown on the map when `coordinatesVerified == true`. Only `isPublished == true` places are publicly readable.

## 5. How products connect to places
`products/{productId}.placeId` → `places/{placeId}`. Rules require the place to exist. Price is a number in SAR or `null` (never 0 for unknown). Availability ∈ `available | unavailable | seasonal | unknown`.

## 6. How images are stored and displayed
Firestore stores a URL string (`imageUrl`, `locationImageUrl`, `menuImageUrls[]`). `SmartImage` shows a placeholder when the URL is missing or fails, so broken images do not break the layout. Paths under `/public` (e.g. `/images/places/x.jpg`) already work.

## 7. Firebase Storage
Code exists (`storageService.js`, `storage.rules`) but is **not usable** on Spark (see §3).

## 8. Can the Admin Dashboard add everything?
All text fields: yes. Images: **no** (Storage-only upload). Fixed with a minimal change (see §10).
Admin places are created with random Firestore IDs (not stable slugs).

## 9. Import script
Available. Uses stable IDs and `set(..., {merge:true})` → re-running updates instead of duplicating. It never deletes unless `--clear-demo` is passed (deletes only `isDemo == true` docs). Needs a service-account JSON on the runner's own computer. Supports `--dry-run`.

## 10. Changes made (smallest safe change)
- `src/components/admin/ImageUploader.jsx`: optional `onPathChange` prop → a text field where the admin can type a free static path such as `/images/places/place-cafe-01.jpg`, plus `isValidImagePath()`.
- `PlaceForm.jsx` (place + location image) and `ManageMenus.jsx` (product image) pass `onPathChange`. "Suggest an update" is unchanged.
- `src/locales/en.json`, `ar.json`: 2 new keys each (`admin.imagePathLabel`, `admin.imagePathInvalid`).
- `public/images/places|products|menus/` folders created.
- `tests/unit/validation.test.js`: 2 tests for `isValidImagePath`.
No design, rules, dependency or Firebase-config changes.

## Static image limitation
Images in `public/images` are part of the code: adding a new image needs a project update and redeploy. The dashboard does not upload images on the Spark plan.
