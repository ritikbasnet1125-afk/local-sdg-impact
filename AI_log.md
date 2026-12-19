# AI Usage Disclosure — ClimateWatch (SDG 13)

- **Course / Project:** BIT60124 Web Technology Assignment 1 (`index.html`, `style.css`, `script.js`, `data.json`)
- **AI Tool Used:** ChatGPT (learning and coding assistant), Gemini
- **Purpose:** Planning, code explanations, debugging, and layout styling

## What I Used AI For
- **Structure & Styling:** Building the mobile-first layout (`640px` / `1024px` breakpoints), CSS variables, and light/dark theme toggle (`cw_theme`).
- **Data & Interactivity:** Explaining `fetch()`, `map()` / `filter()` / `reduce()`, event delegation, °C/°F conversion, and `URLSearchParams` share links.
- **Core Features:** Drafting logic for the 3-day forecast, Past 15 Days viewer, Explorer search/sort/favourites (`cw_favourites`), geolocation lookup, and validated observation form (`cw_user_records`).

## Data & AI Limitations
- `data.json` holds **69 secondary/API records** from Open-Meteo (`Asia/Kathmandu`, 3–25 Dec 2026 across Kathmandu, Bhaktapur, and Lalitpur)—not personal field measurements.
- The generated code uses a hard-coded fallback date (`2026-12-18`) and default Kathmandu coordinates (`27.7172`, `85.324`) for user-submitted records. I need to review these details and confirm the DHM 2023 stats in the `#about` section.

## Verification Checklist (To Complete Myself)
- [ ] Test all interactive features and responsive layouts on phone and laptop.
- [ ] Record real DevTools Network headers, `nslookup` output, and a genuine Lighthouse report.
- [ ] Make one independent code edit and document it below.
- [ ] Review all JavaScript functions so I can explain them in the viva.

