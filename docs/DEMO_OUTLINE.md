# Demo video (5–10 min) and live presentation outline

**Before recording:** import real (or demo) data, create one admin and one student account, set a valid weather key, and clear localStorage so recent searches start empty. Record at 1440 px. Keep a phone or devtools at 375 px ready.

| Time | Segment | What to show | Speaker |
|---|---|---|---|
| 0:00–0:40 | **Problem & idea** | Today students walk between buildings to find food. KAU Eats is a bilingual campus dining guide (not ordering). Show the home hero. | PM |
| 0:40–1:40 | **Search** | Type "mat…" to show grouped autocomplete and keyboard selection. Search "Matcha" to show every product with place, location and price. Switch to Arabic and search "ماتشا". Show recent searches. | Frontend |
| 1:40–2:40 | **Explore & place details** | Category / building filters, sort by price (note on places). Open a place: menu search, original menu zoom viewer, map / directions, last menu update. | Frontend |
| 2:40–3:30 | **Auth & protected routes** | Click a heart as a guest, get sent to login, return with the favourite saved. Register validation errors. Profile (edit name). | Backend |
| 3:30–4:30 | **Innovative features** | Compare 3 matcha drinks (lowest price + size warning). Near my building. Weather card (live/cached label) and recommended products. Leave a review and watch the average update. Submit a suggestion. | All |
| 4:30–5:00 | **External API resilience** | Block `/api/weather` in DevTools: the fallback message appears and the rest of the site still works. | Backend |
| 5:00–6:30 | **Administration** | Dashboard stats. Add a product with an unknown price (blank), upload a photo with progress, and watch "menu updated" change. Hide a review. Process the suggestion (status + note) and show that data does not change until edited. | Backend |
| 6:30–7:15 | **Security** | Log in as a student and open `/admin` (blocked). Briefly show `firestore.rules` (custom claim, one-review-per-user id) and the rules tests. | Backend |
| 7:15–8:00 | **Design & responsiveness** | Dark mode, Arabic RTL, 375 px mobile menu, tables as cards, keyboard focus. | Frontend |
| 8:00–8:45 | **Code quality & wrap-up** | Folder structure, contexts/services, `npm test` passing, README / traceability. Limitations and next steps. | PM |

## Live classroom presentation (≈10 min)

1. Title slide: KAU Eats, team, roles (30 s)
2. Problem → solution → audience (1 min)
3. Architecture diagram: React SPA ↔ Firebase Auth/Firestore/Storage, Vercel `/api/weather` → OpenWeatherMap, Cloud Functions (1 min)
4. Live demo following the video's happy path (5 min). Keep the video ready as a backup if the network fails.
5. Security model: custom claims, rules, no secrets in the bundle (1 min)
6. Challenges and lessons: Arabic search normalisation, RTL, honest data handling (1 min)
7. Q&A (30 s)

**Backup plan:** if Wi-Fi fails, run `npm run preview` locally with the demo dataset (preview mode works offline except fonts, weather and maps).
