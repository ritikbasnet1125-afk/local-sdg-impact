# Data Sources & Attribution — ClimateWatch (SDG 13)

This file documents the datasets, references, fields, and limitations used in the **ClimateWatch — SDG 13 Local Climate Impact** website (`index.html`, `script.js`, `style.css`, `data.json`).


## 1. Primary Dataset (`data.json`)

- **Generated timestamp:** `2026-12-18T08:08:39Z`
- **Timezone:** `Asia/Kathmandu`
- **Date range:** `2026-12-03` to `2026-12-25` (23 days per city)
- **Total records:** 69 entries (3 cities × 23 days)

### Locations Covered

| City | Latitude | Longitude | Record Count | Date Range |
| Kathmandu | `27.7172` | `85.324` | 23 | 2026-12-03 to 2026-12-25 |
| Bhaktapur | `27.671` | `85.4298` | 23 | 2026-12-03 to 2026-12-25 |
| Lalitpur | `27.6588` | `85.3247` | 23 | 2026-12-03 to 2026-12-25 |

### Fields Stored per Record

| Field | Description / Unit |
| `id` | Unique record identifier (e.g., `kathmandu-2026-12-03`) |
| `city` | City name (`Kathmandu`, `Bhaktapur`, or `Lalitpur`) |
| `lat` / `lon` | Geographic coordinates (decimal degrees) |
| `date` | Observation or forecast date (`YYYY-MM-DD`) |
| `tempMax` / `tempMin` | Daily maximum and minimum temperature (`°C`) |
| `humidity` | Relative humidity (`%`) |
| `windMax` | Maximum daily wind speed (`km/h`) |
| `rainChance` | Precipitation probability (`%`) |
| `rainMm` | Total daily rainfall (`mm`) |
| `condition` | Weather condition label (e.g., `Fog`, `Overcast`, `Light drizzle`) |
| `icon` | Emoji icon matching the weather condition |



## 2. Background Climate Reference (`index.html` — About SDG 13)

The **About SDG 13** section cites the **Department of Hydrology and Meteorology (DHM) Nepal Climate Summary 2023** for national context:
- Average annual maximum temperature: **27.9°C** (0.6°C above normal)
- Average annual minimum temperature: **15.6°C** (0.5°C above normal)
- Total precipitation: **91.2% of normal** (~1570.4 mm)



## 3. User-Submitted Data (`localStorage`)

Any new observation entered through the **Report Data** form (`#record-form`) is stored locally in the user's browser under the `cw_user_records` key—it is not sent to a backend server and does not modify `data.json`.

Other browser storage keys used by the app:
- `cw_theme` — saved light/dark theme preference
- `cw_recent` — up to 5 recent city searches
- `cw_favourites` — bookmarked record IDs from the Explorer section



## 4. Limitations & Disclosure

- **No backend database:** User-submitted observations exist only in the browser where they were entered and default to Kathmandu coordinates (`27.7172`, `85.324`).
- **Scope:** Records reflect daily weather conditions for three cities in Kathmandu Valley and should not be interpreted as long-term multi-decade climate change trends on their own.

