# Requirements traceability — CPIT-405 group project

Source of requirements: <https://cpit405.com/project.html>. Grading weights: Functionality 50%, UI 20%, Code quality 10%, Innovation 10%, Presentation 10%.

| Course requirement | Where it is implemented | Evidence / tests |
|---|---|---|
| **React (latest)** | React 19 + Vite 8 (`package.json`) | `npm run build` |
| **React Router** | `src/App.jsx` (17 routes incl. 404, nested admin), `useSearchParams` in Explore/Compare/Admin | Manual Z1, I6 |
| **Hooks / Context API** | `src/context/*` (Theme, Language, Toast, Auth, Data, Favorites, Compare); custom hooks in `src/hooks/` | Unit tests use hook helpers |
| **CSS3** | `src/styles/index.css` (custom properties, grid/flex, logical properties for RTL, media queries) | Manual I1–I3 |
| **fetch / axios** | `src/services/weatherService.js`, `api/_weatherCore.js` | `tests/unit/services.test.js` |
| **Registration & login** | `src/pages/Register.jsx`, `Login.jsx`, `src/services/authService.js` | Manual A1–A5 |
| **Secure password handling** | Firebase Authentication only; no passwords stored anywhere | Manual A1, rules |
| **Session management** | Firebase persistence (local vs session via Remember me), `AuthContext` waits for session restore | Manual A8 |
| **User profile management** | `src/pages/Profile.jsx` (name, verified email change, password reset, activity) | Manual |
| **Protected routes + redirects** | `src/routes/ProtectedRoute.jsx` (keeps `state.from`), `src/utils/redirect.js` | `core.test.js` (redirectTarget), Manual Z1 |
| **Role-based access** | `src/routes/AdminRoute.jsx`, `admin` custom claim, `firestore.rules`, `storage.rules`, `scripts/set-admin.js`, `functions/setUserRole` | `tests/rules/security.rules.test.js`, Manual Z2–Z6 |
| **External API** | OpenWeatherMap via `/api/weather` proxy; `src/components/weather/WeatherRecommendation.jsx` | `services.test.js`, Manual W1–W5 |
| **Loading, error, feedback** | `States.jsx` (spinner, skeletons, empty, error+retry), `ToastContext` | Manual |
| **Data processing & display** | Temperature classification → product recommendations (`src/utils/weather.js`) | `core.test.js` |
| **Organized structure / modular components** | `src/components/{common,layout,places,products,search,reviews,weather,admin}`, services layer, utils | Code review |
| **Readable, commented code** | JSDoc headers on contexts, services and utilities | Code review |
| **Proper error handling** | `src/utils/errors.js` maps Firebase codes to friendly messages | Manual A3, A5 |
| **Responsive design** | Breakpoints at 1100/960/720/420 px; mobile nav; tables become stacked cards | Manual I3 |
| **Performance** | Route code-splitting (`React.lazy`), vendor chunks, lazy Leaflet and Storage SDK, lazy images, debounced search, cached dataset, 15-minute weather cache, listener cleanup | `npm run build` output |
| **Accessibility** | Skip link, semantic landmarks, labelled inputs, `aria-invalid` + `role="alert"` errors, ARIA combobox search, focus-trapped dialogs, radio-based star input, visible focus, reduced motion, status not colour-only | Manual I4–I5 |
| **Form validation** | `src/utils/validation.js` (all forms) | `validation.test.js` |
| **Search and filtering** | `src/utils/search.js`, `src/utils/normalize.js`, `src/pages/Explore.jsx` | `core.test.js`, Manual S1–S8 |
| **Data persistence** | Firestore (profiles, places, products, favourites, reviews, suggestions); localStorage (theme, language, recent searches, comparison, weather cache) | Manual U2 |
| **GitHub repo + README** | `README.md`, `.gitignore`, `.env.example` | — |
| **Live deployed demo** | `vercel.json` (SPA rewrites + API) | ⬜ Team to deploy |
| **5–10 min video + presentation** | `docs/DEMO_OUTLINE.md` | ⬜ Team to record |

## Innovation features (graded 10%)

| Feature | Files |
|---|---|
| Bilingual product search with Arabic normalisation and aliases | `src/utils/normalize.js`, `src/utils/search.js` |
| Cross-place price comparison with honesty warnings | `src/pages/Compare.jsx`, `src/utils/compare.js` |
| Weather-aware recommendations linked to real menu items | `src/utils/weather.js`, `WeatherRecommendation.jsx` |
| Find food near my building (no GPS tracking) | `src/utils/geo.js`, `NearBuilding.jsx` |
| Crowd-sourced corrections with an admin workflow | `SuggestUpdate.jsx`, `ManageSuggestions.jsx` |
