# KAU Eats — Testing

## Automated tests

| Suite | Command | Status when this repository was built |
|---|---|---|
| ESLint | `npm run lint` | ✅ Passed with 0 errors and 0 warnings |
| Unit tests (Vitest, jsdom) | `npm test` | ✅ 43/43 passed |
| Production build | `npm run build` | ✅ Succeeded |
| Security rules (`tests/rules/security.rules.test.js`) | `npm run test:rules` | ⚠️ **Not run yet.** The build environment could not download the Firestore emulator. Run it locally with Java 21+ before submission and record the result here. |

The unit tests cover:

- Arabic and English text normalisation
- Search by place, product, alias, category and building
- Arabic search, search modes and empty results
- Autocomplete grouping and de-duplication
- Weather temperature thresholds and recommendation logic
- Weather caching (15 minutes), missing configuration, network failure, and non-JSON responses
- Price sorting (unknown prices last), place minimum-price sorting and popularity sorting
- Rating aggregation (hidden reviews excluded)
- Unknown price stored as `null`
- Menu-change detection (for `lastMenuUpdatedAt`)
- Recent searches (unique, capped)
- Login redirect target
- All form validators
- EN/AR translation key parity, and checks that every key used in the source exists
- Demo seed shape (5/3/4, all `isDemo`, no coordinates) and the CSV/JSON import parser and validator

The rules tests cover:

- Guests: read published data only, no writes
- Users: profile role is forced to `user`, users cannot change their own role or edit other users
- Favorites: only your own, with deterministic IDs
- Dining data: only admins can write places, and category validation applies
- Stats: never writable by clients
- Reviews: one per user per place, rating range enforced, no editing others, no self-moderation, admins can moderate
- Suggestions: created as pending, only admins can approve, private to the owner
- Storage: only admins upload dining images, type is validated, users upload only to their own suggestion folder

## Manual test checklist

Record **Pass/Fail**, the tester and the date. Test in English **and** Arabic, light **and** dark, at 375 / 768 / 1024 / 1440 px.

### Authentication
| # | Test | Expected | Result |
|---|---|---|---|
| A1 | Register with valid data | Account created, profile doc with `role: "user"`, redirected | |
| A2 | Register with empty fields, bad email, short password or mismatched passwords | Inline messages, nothing submitted | |
| A3 | Register with an existing email | "Account already exists" on the email field | |
| A4 | Login with correct credentials | Welcome toast, redirected to the intended page | |
| A5 | Login with a wrong password | "Email or password is incorrect" | |
| A6 | Forgot password | Confirmation screen, email received | |
| A7 | Logout | Toast, redirected home, protected pages blocked | |
| A8 | Refresh with Remember me on / off; close the tab | Session kept / session ends with the tab | |

### Authorization
| # | Test | Expected | Result |
|---|---|---|---|
| Z1 | Open `/favorites` or `/profile` as a guest | Redirected to login, returned to the page afterwards | |
| Z2 | Open `/admin` as a standard user | "Administrators only" screen | |
| Z3 | In the console, call `updateDoc(doc(db,'users',uid),{role:'admin'})` as a user | `permission-denied` | |
| Z4 | As a user, write to `places` or `stats` | `permission-denied` | |
| Z5 | As a user, upload to `places/...` in Storage | `storage/unauthorized` | |
| Z6 | Edit another user's review or favourites | `permission-denied` | |

### Search and filtering
| # | Test | Expected | Result |
|---|---|---|---|
| S1 | Search "Matcha" | Every matcha product, with place, location and price | |
| S2 | Search "ماتشا", "قهوه", "قهوة" | Same results regardless of letter variants | |
| S3 | Type slowly | Autocomplete groups Places/Products/Categories/Locations; ↑/↓/Enter/Esc work | |
| S4 | Recent searches | Appear on focus; Delete key or ✕ removes one; "Clear all" works | |
| S5 | Category, zone and building filters | Results and count update; URL updates | |
| S6 | Sort by price (products and places) | Numeric order, unknown prices last, place note shown | |
| S7 | Sort by most popular | Ordered by saves (needs Functions) | |
| S8 | Search "zzzz" | Helpful empty state with Clear filters | |

### User features
| # | Test | Expected | Result |
|---|---|---|---|
| U1 | Heart a place and a product | Toast, heart filled everywhere, shown in Favorites tabs | |
| U2 | Log in on another browser | Same favourites | |
| U3 | Heart while logged out | Sent to login; favourite added after login | |
| U4 | Compare three matcha items | Lowest highlighted; size-difference warning; persists on refresh | |
| U5 | Near my building | Grouped by building → zone → elsewhere; no walking times | |
| U6 | Submit, edit and delete a review | Average and distribution update | |
| U7 | Submit a suggestion with a photo | Appears on profile as Pending | |

### Administration
| # | Test | Expected | Result |
|---|---|---|---|
| D1 | Create, edit, archive, restore and delete a place | Persists; archived place hidden publicly | |
| D2 | Upload or replace a place photo, location photo and menu photos | Preview, progress, old file removed | |
| D3 | Add a product, change its price, set unknown price (blank) | Place "menu updated" date changes; blank shows "Price unknown" | |
| D4 | Publish or unpublish a place or product | Visibility changes on the public site | |
| D5 | Hide and restore a review | Public average updates | |
| D6 | Process a suggestion (status + note) | User sees the status and note; data unchanged until edited | |
| D7 | Invalid image (PDF, >5 MB) | Validation message, no upload | |

### External API
| # | Test | Expected | Result |
|---|---|---|---|
| W1 | Valid key | Temperature, description, icon, "Live weather", linked products | |
| W2 | Reload within 15 minutes | "(cached)" label, no new request | |
| W3 | Remove `OPENWEATHER_API_KEY` | "not configured" message; rest of site works | |
| W4 | Offline / DevTools block `/api/weather` | "unavailable" + Try again | |
| W5 | Thresholds (temporarily edit `WEATHER_THRESHOLDS`) | Hot → cold drinks; cool → hot drinks | |

### Interface
| # | Test | Expected | Result |
|---|---|---|---|
| I1 | Switch to Arabic | All text translated, `dir="rtl"`, layout mirrored, persists | |
| I2 | Dark mode on every page incl. admin and modals | Consistent, persists | |
| I3 | 375 px | No horizontal scroll; hamburger menu; tables become cards | |
| I4 | Keyboard only | Skip link, visible focus, dialogs trap focus, Esc closes | |
| I5 | OS reduced motion | Animations disabled | |
| I6 | Deep link refresh on deployment (`/admin/menus`) | Page loads (SPA fallback) | |
