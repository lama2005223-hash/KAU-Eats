# Student 3 — Technical Handover (V4)

## Files changed
| File | Change | Why |
|---|---|---|
| `src/components/admin/ImageUploader.jsx` | Optional `onPathChange` prop: text field for a static image path (`/images/...`) + exported `isValidImagePath()` | Firebase Storage is unavailable on the Spark plan, so dashboard uploads fail (402/403). Admins can now point to images stored in `public/images` for free |
| `src/pages/admin/PlaceForm.jsx` | Passes `onPathChange` for place + location image | same |
| `src/pages/admin/ManageMenus.jsx` | Passes `onPathChange` for product image | same |
| `src/pages/PlaceDetails.jsx` | Hero image shows the "Demo image" badge only when `place.isDemo` | Before, every real place without a location photo had its real photo labelled "Demo image" |
| `src/locales/en.json`, `ar.json` | 2 keys: `admin.imagePathLabel`, `admin.imagePathInvalid` | UI text for the new field |
| `tests/unit/validation.test.js` | 2 tests for `isValidImagePath` | |

## Added
- `data/kau-campus-data.json` — import file: 6 buildings, 10 places, 317 products (stable IDs, unknown = `null`, `isDemo: false`).
- `public/images/places/`, `public/images/menus/`, `public/images/products/illustrations/` (generic category illustrations, not photos).
- `docs/KAU-Eats-Campus-Data.xlsx` (Summary, Dining Places, Products, Buildings).
- `docs/STUDENT3_*.md` reports, `docs/screenshots/local-verification/`.

## Not changed
Design, Firebase config, Security Rules, dependencies, auth, Storage rules, demo seed.

## Database
- Collections written by the import: `buildings`, `places`, `products` (create/merge by stable ID, no deletes).
- Firebase Storage: **not used** (Spark plan). Images are static files under `public/images`, referenced by path in Firestore. Adding/replacing an image requires a code update + redeploy.
- Demo data: **not deleted**. Do not run `--clear-demo` / `seed:demo` without team approval.

## How to import (run on your own computer — key never leaves it)
1. Firebase Console → Project settings → Service accounts → Generate new private key → save as `service-account.json` in the project root (already git-ignored; never commit/share it).
2. `npm ci`
3. Dry run: `GOOGLE_APPLICATION_CREDENTIALS=./service-account.json node scripts/import-data.js data/kau-campus-data.json --dry-run`
   (Windows PowerShell: `$env:GOOGLE_APPLICATION_CREDENTIALS="./service-account.json"` then the `node` command.)
4. Real import: same command without `--dry-run`. Expected: `Import complete.`
5. Open the site, check the places, then delete `service-account.json` from your computer.
6. Deploy the updated code (images live in `public/`).

## Checks run (2026-12-14)
| Command | Result |
|---|---|
| `npm ci` | OK |
| `npm run build` | OK |
| `npm test` | 45/45 passed |
| `npm run lint` | OK, 0 problems |
| Import `--dry-run` | 6 buildings, 10 places, 317 products, 0 validation errors |
| Local preview with dataset (Playwright, 9 pages, EN/AR, 1366/768/390 px) | 0 broken images, no app errors (only blocked Google Fonts + `/api/weather` which needs Vercel) |

Not tested here: writing to the live Firestore (network blocked from the build environment) and the admin form UI (needs sign-in).

## Known limitations / for Student 4
- The site loads every published product on each visit (≈320 reads). Spark free tier = 50k reads/day.
- "Suggest an update" photo upload uses Firebase Storage → fails on Spark. Out of Student 3 scope.
- `ZONES` in `src/utils/constants.js` are placeholders; places have `zone: null`.
- No verified coordinates → map hidden for all places (by design).
- `openingHours` is a single free-text field (not bilingual).
- Multi-size items are separate products sharing a `comparisonGroup` (e.g. Latte M / Latte L).
