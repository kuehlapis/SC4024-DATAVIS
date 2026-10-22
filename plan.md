# SC4024 Data Visualisation — Project Plan

**Working title:** *"House Rules: How Cities Shape Airbnb"*
A lightweight interactive web app: a rotating globe → fly into a city → 3D streets, where each step reveals a new visualisation. The app is recorded into the ≤ 6-min graded video.

> Status legend used below: ✅ = verified on the real data (numbers shown) · 🔎 = idea still to verify

---

## 1. The assignment in one page

| Item                         | Requirement                                                                                                                                                             |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Main deliverable**   | A **video** (≤ 6 min, ≤ 720p, mp4/mov) on YouTube, named by group no. (e.g. `G01`). Content past 6:00 is not assessed.                                        |
| **Second deliverable** | A **summary report** (≤ 2 pages incl. figures/refs, ≥ 11pt) on the template `Summary report-Grp_No.docx`.                                                     |
| **Deadline**           | Both before **Friday, Week 12, 12 noon**. The group lead submits once.                                                                                            |
| **Must-haves**         | Video opens with **title + both names**. Each student narrates **their own part in their own voice** (~3 min each). No TTS.                                 |
| **Clarity**            | No small fonts or unreadable plots at 720p, or marks are lost.                                                                                                          |
| **Originality**        | Don't imitate existing visualisations of the same dataset. Novelty is graded.                                                                                           |
| **Report must cover**  | Objectives, dataset background, **novelty**, **technical challenges & innovation**, **tools used**, references, **each member's contribution**. |

| Criterion             | Weight | What it means for us                                                                                                                                                      |
| --------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Visualisations        | 30%    | Variety across the 4 chart families (comparison, composition, relation, distribution) plus maps/time, each correct for its data type and perceptually sound (Ch 3, 5, 6). |
| Techniques            | 30%    | Animation, sequencing, interactivity, transitions. **This is where the web app earns marks.**                                                                       |
| Novelty & originality | 20%    | Things nobody else does with this data. List them in the report.                                                                                                          |
| Presentation          | 20%    | Clear narration, good-looking visuals.                                                                                                                                    |

> **Framing:** the app is the *instrument*; the video is what's graded. Design every scene to be *recorded*: big type, one message per scene, keyboard "next".

---

## 2. Data sources

### 2.1 Primary: Inside Airbnb city snapshots (`insideairbnb.com/get-the-data`, CC BY 4.0)

Inside Airbnb regularly collects every public Airbnb listing in a city and publishes it as free files. **123 regions** are available, and the latest snapshots are all from **Sept 2026**, so cities compare at the same moment. **120 city files share an identical 90-column `listings.csv`** (all headers checked). Only 3 country-level files (Ireland, Malta, NZ) differ, so we skip them.

**Cities we fetch (16), with their Sept 2026 listing counts:**

| City     | Listings | City      | Listings | City           | Listings | City      | Listings |
| -------- | -------- | --------- | -------- | -------------- | -------- | --------- | -------- |
| New York | 29,918   | Tokyo     | 35,970   | Sydney         | 20,833   | Barcelona | 15,236   |
| London   | 91,954   | Singapore | 3,208    | Cape Town      | 27,760   | Amsterdam | 10,612   |
| Paris    | 77,149   | Bangkok   | 30,922   | Rio de Janeiro | 48,247   | Hong Kong | 6,614    |
| Lisbon   | 25,020   | Rome      | 37,451   | Mexico City    | 30,468   | Istanbul  | 27,232   |

≈ **550,000 listings** in total.

**Files we fetch per city**, at
`https://data.insideairbnb.com/<country>/<region>/<city>/<snapshot-date>/...`
(e.g. `.../singapore/sg/singapore/2026-09-23/data/listings.csv.gz`):

| File (path suffix)                        | One row =                                     | Size range                                       | Used for                                       | Link key                                                 |
| ----------------------------------------- | --------------------------------------------- | ------------------------------------------------ | ---------------------------------------------- | -------------------------------------------------------- |
| `data/listings.csv.gz`                  | one listing                                   | 3k (Singapore) – 92k (London) rows              | almost every chart                             | `id`                                                   |
| `visualisations/reviews.csv`            | one guest review (`listing_id`, `date` only) | 46k (Singapore) – 2.5M (Paris) rows; ~12M+ total | COVID lines (V4), seasonal clocks (V3)         | `listing_id` → `listings.id`                        |
| `visualisations/neighbourhoods.geojson` | one neighbourhood outline                     | 20 (Paris) – 223 (NYC) shapes                   | choropleths (V15, V16)                         | `neighbourhood` → `listings.neighbourhood_cleansed` |
| `data/calendar.csv.gz` *(optional)*     | one listing × one day                         | 365 × listings (very large)                     | sold-out-dates heatmap (V21), 1–2 cities only | `listing_id`                                           |

**Columns we keep from `listings.csv`** (~25 of 90; the rest, such as photo URLs, host bios and scrape IDs, are dropped at load):

| Purpose            | Columns                                                                                                                             | Feeds                                                                     |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Where              | `latitude`, `longitude`, `neighbourhood_cleansed`, `neighbourhood_group_cleansed` (NYC & Singapore only)                    | maps, skyline (V10, V13, V15)                                             |
| What kind          | `room_type`, `property_type`, `accommodates`                                                                                  | % whole homes (V1, V16), treemap (V18)                                    |
| Rules / regulation | `minimum_nights`, `license`                                                                                                     | regulation scatter (V2), 30-night wall (V11), Singapore gap (V17), compliance (V14) |
| Host               | `host_id`, `calculated_host_listings_count`, `host_is_superhost`                                                              | who owns the city (V5, V19)                                               |
| Activity           | `number_of_reviews`, `number_of_reviews_ltm`, `first_review`, `last_review`, `estimated_occupancy_l365d`                  | market health / ghost listings (V6), occupancy (V20)                      |
| Money              | `price` (local currency, shown with "$", so must be converted to USD)                                                          | price comparisons (V20, V23)                                              |
| Ratings            | `review_scores_rating` + `_accuracy`, `_cleanliness`, `_checkin`, `_communication`, `_location`, `_value`             | rating inflation (V7), sub-score heatmap (V8)                             |
| Extras 🔎          | `amenities`, `name`                                                                                                             | amenity uplift (V23), title words (V24)                                   |

### 2.2 Secondary: historical snapshots from Kaggle (the "before" pictures)

Inside Airbnb only gives away the latest snapshot plus the last 12 months free; older data needs a [data request](https://insideairbnb.com/data-requests/). Most Airbnb datasets on Kaggle are **re-uploads of older Inside Airbnb snapshots**, so they fill that gap for free, in a compatible format with **real listing IDs**.

| Snapshot | Kaggle dataset (`owner/name` → file) | Rows × cols | Why it matters | Notes |
|---|---|---|---|---|
| **NYC, Jul 2019** | `dgomonov/new-york-city-airbnb-open-data` → `AB_NYC_2019.csv` | 48,895 × 16 | Pre-law baseline with real prices (median Manhattan $150, Bronx $65) | Real IDs: **7,346 listings still live in 2026** → row-level tracking. Very popular on Kaggle, so never analyse it alone |
| **NYC, Mar 2023** | `godofoutcasts/new-york-city-airbnb-2023-public-data` → `NYC-Airbnb-2023.csv` | 42,931 × 18 | Law passed, registration open, enforcement not yet started | Has `license`, `number_of_reviews_ltm` |
| **NYC, Jan 2024** | `vrindakallu/new-york-dataset` → `new_york_listings_2024.csv` | 20,758 × 22 | 4 months after enforcement began (5 Sep 2023) | ⚠ Row count looks low; may be a filtered upload, so trust its percentages more than its count |
| **Singapore, Aug 2019** | `jojoker/singapore-airbnb` → `listings.csv` | 7,907 × 16 | Pre-COVID Singapore baseline | 672 listings still live in 2026 |

All four share the core "summary" columns (`id`, `host_id`, `neighbourhood_group`, `neighbourhood`, `latitude`, `longitude`, `room_type`, `price`, `minimum_nights`, `number_of_reviews`, `last_review`, `calculated_host_listings_count`, `availability_365`). Cross-time comparisons use only these.

Rejected Kaggle uploads: `rhonarosecortez/new-york-airbnb-open-data` ("NYC Sep 2024", only 426 listings, incomplete) and commercial market data (`jasonairroi/*`, unclear licence/method).

**Optional: `arianazmoudeh/airbnbopendata`** (the first file we downloaded) is used *only* for the "too perfect to be true" scene (V22). Its `price`, `service fee` (always exactly 20% of price), `Construction year`, `review rate number`, `cancellation_policy`, `instant_bookable` and `host_identity_verified` are **synthetic uniform random values** (Manhattan mean price $623 vs Bronx $628), and its IDs were renumbered (27 of ~102k match). Never use it for findings.

### 2.3 Small lookup tables we add by hand

- **City population** → listings per 1,000 residents.
- **FX rates at snapshot date** → USD prices. (Every city's `price` is written with "$" but is in **local currency**: Tokyo median "$20,322" is yen.)

---

## 3. Data pipeline: how the datasets are merged

```
for each chosen city:
    listings  ──stack (pd.concat, + city, country, snapshot, price_usd)──►  all_listings
    reviews   ──stack (+ city)───────────────────────────────────────────►  all_reviews
    geojson   ──keep per city (joined on neighbourhood_cleansed)

NYC 2019 + 2023 + 2024 (Kaggle) + 2026 (Inside Airbnb)
    ──stack on the shared summary columns (+ snapshot)──►  nyc_timeline
    ──join 2019 ↔ 2026 on id──►  nyc_survivors   (same listing, then vs now)
Singapore 2019 (Kaggle) + 2026 (Inside Airbnb)  ──same──►  sg_timeline
                                 │
                                 ▼
            Python (pandas) builds SMALL outputs for the browser:
            • cities.json             one row per city (globe + comparisons)
            • monthly.json            reviews per city per month
            • nyc_points_<snap>.bin   lat/long/type/min-nights per NYC snapshot
            • nyc_timeline.json       borough × snapshot summary
            • nyc_survivors.json      2019 listings: survived? min nights & price then/now
            • sg_points.json          Singapore 2019 & 2026
```

Rule: **stack** files with the same columns, **join** on shared IDs (within a city, or the same city across time), and **aggregate** before anything reaches the browser.

### Cleaning checklist

| Issue                                                                                                        | Fix                                                                        |
| ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| Price in local currency, as text (`"$1,114.00"`)                                                           | strip symbols → float → × FX rate → `price_usd`                      |
| Price missing for 7–44% of listings (Paris 44%)                                                             | don't impute; compare prices only on listings with a price, and say so     |
| Licence blank means "not required" in some cities                                                            | treat licence-fill % as a **regulation indicator**, not missing data |
| Only NYC & Singapore have `neighbourhood_group_cleansed`                                                   | use `neighbourhood_cleansed` + geojson everywhere                        |
| Old snapshots have 16–22 columns vs 90 today                                                                | compare across time only on the shared summary columns (§2.2)             |
| Old snapshots: `neighbourhood_group` vs today's `neighbourhood_group_cleansed`                            | rename to one `borough` column                                             |
| NYC Jan 2024 upload may be filtered (20,758 rows)                                                            | use its percentages; caption its count                                     |
| Prices across years are not inflation-adjusted                                                               | say "nominal USD", or adjust with US CPI if we show price change           |
| `reviews.csv` only includes listings **still live** today (survivorship)                             | treat old years as a lower bound; caption it                               |

---

## 4. Verified insights (the story backbone)

All numbers come from the Sept 2026 Inside Airbnb snapshots unless a Kaggle snapshot date is given.

### I-1 ✅ NYC's short-stay law, seen across four real snapshots (Local Law 18: passed Jan 2022, enforced 5 Sep 2023)

| Snapshot | Listings | % min stay ≥ 30 nights | % whole homes |
|---|---|---|---|
| Jul 2019 (Kaggle) | 48,895 | **9.2%** | 52.0% |
| Mar 2023 (Kaggle), law passed, before enforcement | 42,931 | **46.9%** | 56.6% |
| Jan 2024 (Kaggle), after enforcement | 20,758* | **85.1%** | 55.6% |
| Sep 2026 (Inside Airbnb) | 29,918 | **80.7%** | 54.8% |

% min stay ≥ 30 nights, by borough:

| Borough | 2019 | 2023 | 2024 | 2026 |
|---|---|---|---|---|
| Manhattan | 13.0% | 55.0% | 77.6% | 76.6% |
| Brooklyn | 6.3% | 45.9% | 89.7% | 85.0% |
| Queens | 6.4% | 35.8% | 89.7% | 82.1% |
| Bronx | 3.5% | 22.4% | 92.7% | 84.8% |
| Staten Island | 5.1% | 26.8% | 89.7% | 83.2% |

- **Hosts moved before enforcement began:** about half had already switched by March 2023. Manhattan moved first; the outer boroughs caught up after enforcement.
- **Listings that survived, followed one by one (2019 → 2026, real IDs):** only **7,346 of 48,895 (15.0%)** of 2019 listings still exist. Among them, minimum stay ≥ 30 nights went from **12.7% → 92.0%**. Whole homes survived more often (17.3%) than private rooms (13.1%) and shared rooms (2.5%). Their median price went **$117 → $155** (nominal, n = 3,047 with prices). Only 25% of survivors had a review in the last 12 months.
- Only **1,521** whole homes still allow stays under 30 nights, and **99.5%** of them show a registration number or "Exempt".
- Only **35.7%** of NYC listings had a review in the last 12 months, the 2nd-lowest of 16 cities.

*Jan 2024 upload may be filtered; trust its percentages more than its count.*

### I-2 ✅ Cities regulate in different ways, and each leaves a different fingerprint

| City                          | Licence filled | Min stay ≥ 30  | Hosts with 10+ listings | Active (reviewed in last 12 mo) |
| ----------------------------- | -------------- | --------------- | ----------------------- | ------------------------------- |
| Amsterdam                     | 95.6%          | 0.8%            | **3.0%**          | 61.9%                           |
| Sydney                        | 94.1%          | 14.2%           | 34.8%                   | 72.2%                           |
| Lisbon                        | 93.0%          | 2.9%            | 35.0%                   | 75.6%                           |
| New York                      | 17.1%          | **80.7%** | 27.0%                   | **35.7%**                 |
| Singapore                     | 54.1%          | **46.4%** | 50.3%                   | **27.6%**                 |
| Hong Kong                     | 0%             | 18.2%           | **63.0%**         | 37.5%                           |
| Tokyo                         | 68.1%          | 11.7%           | 56.6%                   | **83.1%**                 |
| Rio / Cape Town / Mexico City | ~0%            | ~1%             | 21–29%                 | 66–76%                         |

Three groups emerge: **"licence" cities** (Amsterdam, Sydney, Lisbon, Paris), **"minimum-stay" cities** (NYC, Singapore), and **"open" cities** (Rio, Cape Town, Mexico City, Bangkok, London). Amsterdam's rules all but eliminate professional hosts (3%), while Hong Kong's market is mostly operators (63%).

### I-3 ✅ Singapore: the 3-month rule splits the market in two

- Private homes can only be rented for **≥ 3 months** (HDB flats ≥ 6 months). Fines up to S$200k since 2017; first prosecutions in 2019.

| Singapore | Listings | < 30 nights | 30–89 nights | ≥ 90 nights | Whole homes |
|---|---|---|---|---|---|
| Aug 2019 (Kaggle) | 7,907 | **84.2%** | 6.8% | 9.0% | 52.3% |
| Sep 2026 (Inside Airbnb) | 3,208 | 47.5% | **0.5%** | **45.9%** | 38.4% |

- **The market shrank 60%, and the 3-month rule carved a gap into it:** in 2019 most listings still offered short stays despite the rule; by 2026 the market had split into two groups with almost nothing in between.
- Hotel rooms (662) and serviced apartments (644) are now the biggest property types. Only 27.6% are active, the lowest of all cities checked. 672 of the 2019 listings still exist.
- Oldest surviving listing was first reviewed in **May 2011**.

### I-4 ✅ Everyone gets five stars (rating inflation)

Median rating is **4.7–4.9 in every city**, and 40–75% of rated listings score ≥ 4.8. Ratings barely tell listings apart, so the sub-scores (cleanliness, value, check-in…) are where real differences may hide (🔎).

### I-5 ✅ COVID hit cities very differently

April 2020 reviews as % of April 2019: **Amsterdam 1%, Paris 2%, Barcelona 2%, London 5%** vs **Singapore 26%, Sydney 21%, Tokyo 16%**. Full-year 2020: Rio held 72% and Sydney 66% (domestic travel), while London and Barcelona fell to 29%. (Survivorship caveat applies; see §3.)

### I-6 ✅ Each city has a seasonal fingerprint (and the hemispheres flip)

Busiest month (2023–25 average): London Jul, Paris Jun, NYC/Amsterdam May, **Sydney & Rio Nov**, Tokyo Nov, Barcelona Oct, Bangkok Dec. Peak-to-low ratio: **Tokyo 2.57×** (most seasonal), **Singapore 1.33×** (flattest: no seasons).

### I-7 ✅ Ghost listings

Never-reviewed listings: **Hong Kong 43.6%, Singapore 42.7%**, NYC 27.1% vs Amsterdam 9.4%, Lisbon 11.3%.

### I-8 ✅ A popular Kaggle Airbnb dataset is half synthetic (optional scene)

`arianazmoudeh/airbnbopendata`: flat histograms for price, build year and rating; service fee = price × 0.20 exactly. A data-literacy story (see V22).

### Ideas still to verify 🔎

- Amenities linked to the biggest price uplift (pool, AC, workspace…), per city.
- Superhost premium in price or occupancy.
- Price per guest vs location sub-score by neighbourhood ("good-value neighbourhoods").
- Listing-title words per city ("cozy" in NYC, "view" in Hong Kong?).
- Calendar heatmap: dates that sell out (New Year's Eve, festivals, F1 in Singapore).
- Long stays (28+ nights) rising after COVID (remote work).

---

## 5. Visualisation catalogue

Grouped by zoom level. **Family** = course chart family (Ch 5). **Novelty**: ★ standard · ★★ uncommon · ★★★ distinctive.

### Level 1: Globe (comparing cities)

| #  | Visualisation                                                                                                               | Encoding                                                                    | Family / course link           | Insight it delivers                                | Novelty |
| -- | --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------ | -------------------------------------------------- | ------- |
| V1 | **Spike globe** (rotating 3D globe, one spike per city)                                                               | height = listings per 1k residents; colour = % whole homes; hover = tooltip | Comparison (length), spatial   | Where Airbnb pressure is highest                   | ★★    |
| V2 | **"Regulation fingerprint" scatter**: licence-fill % (x) vs % min-stay ≥ 30 (y), bubble = listings, colour = cluster | position (Q), size, hue (N)                                                 | Relation, bubble plot (Ch 5-3) | The 3 regulatory models (I-2) emerge as clusters   | ★★★  |
| V3 | **Seasonal radial "clocks"** on the globe, a 12-month polar chart per city                                            | angle = month, radius = review share                                        | Comparison over time, radial   | Hemisphere flip; Singapore flat, Tokyo spiky (I-6) | ★★★  |
| V4 | **COVID shock small multiples**: reviews indexed to 2019 = 100, one line per city, synced cursor                      | position over time                                                          | Comparison, line (Ch 5-1)      | Europe collapsed, Sydney/Rio held up (I-5)         | ★★    |
| V5 | **Who owns the city?** Ranked dot plot of % listings from 10+ hosts, or **Lorenz curves**                       | position; line shape                                                        | Distribution/composition       | Amsterdam 3% vs Hong Kong 63%                      | ★★    |
| V6 | **Market health 100% stacked bars**: active / dormant / never reviewed per city                                       | length, hue                                                                 | Composition (Ch 5-2)           | Strict cities = ghost markets (I-1, I-7)           | ★★    |
| V7 | **Rating inflation beeswarm/violins**: rating distribution per city, with a "5 stars" wall                            | position, density                                                           | Distribution (Ch 5-4)          | Everyone is 4.8+ (I-4)                             | ★★    |
| V8 | **Sub-score heatmap**: city × {cleanliness, value, location, check-in, communication, accuracy} 🔎                   | colour value (sequential)                                                   | Relation, heatmap (Ch 5-3)     | Where guests are actually less happy               | ★      |

### Level 2: City (NYC as hero, Singapore as local hero)

| #   | Visualisation                                                                                                 | Encoding                                                      | Family / course link                                | Insight it delivers                                    | Novelty |
| --- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------ | ------- |
| V9  | **Globe → city fly-in** (one continuous camera move, no cut)                                           | animated camera                                               | Technique / sequencing                              | Keeps the viewer oriented                              | ★★★  |
| V10 | **"Airbnb Skyline"**: hexagon columns of listing density rising beside real 3D buildings                | height = density, colour = % whole homes; grey real buildings | Relation; figure-ground (Ch 6-2)                    | Airbnb's "second skyline" vs the physical one          | ★★★  |
| V11 | **"The 30-night wall" morphing histogram**: NYC minimum-nights histogram steps 2019 → 2023 → 2024 → 2026 | bar length; animated transition                               | Distribution (Ch 5-4); information change (Kosslyn) | The law moves the whole distribution to 30 (I-1)       | ★★★  |
| V12 | **Timeline line chart** by borough: % min stay ≥ 30 across the 4 snapshots, with "law passed" / "enforced" markers | position over time; annotated events                     | Comparison, line (Ch 5-1)                           | Manhattan moved first; all boroughs ~80–90% after enforcement | ★★    |
| V13 | **Dot map that recolours / fades** as a time slider steps through the 4 snapshots                       | colour, opacity                                               | Spatial + animation                                 | 49k → 30k listings; what's left shifts to 30+ nights   | ★★★  |
| V25 | **Survival map**: every 2019 listing as a dot; 85% fade out, the 15% survivors glow                       | opacity, colour (pre-attentive pop-out)                      | Spatial; composition                                | Only 15% of 2019 listings still exist (I-1)            | ★★★  |
| V26 | **Same-listing dumbbell / slope chart**: survivors' min nights (and price) 2019 vs 2026, by room type      | position, connecting line                                    | Comparison (Fry's slope chart, Ch 3)                | Survivors went from 12.7% → 92.0% with 30+ night minimums | ★★★  |
| V14 | **Compliance donut**: 1,521 short-stay whole homes, 99.5% registered/exempt                             | angle, centre number                                          | Composition (Ch 5-2)                                | The law is being followed                              | ★      |
| V15 | **Neighbourhood choropleth** with metric toggle (density, % whole homes, % active)                      | sequential colour + legend                                    | Spatial; colour (Ch 6-3)                            | Where Airbnb concentrates                              | ★      |
| V16 | **Bivariate choropleth**: density × % whole homes (2-colour grid legend)                               | two colour ramps blended                                      | Spatial relation                                    | "Tourist apartments" vs "spare rooms" zones            | ★★    |
| V17 | **Singapore split histogram**, animated 2019 → 2026: the 30–89-night range empties and a ≥ 90 peak grows | bar length; animated transition                               | Distribution                                        | The 3-month rule carves a gap into the data (I-3)      | ★★★  |
| V18 | **Singapore property-type treemap**                                                                     | area, hue                                                     | Composition (Wattenberg treemap, Ch 3)              | Hotels & serviced apartments dominate                  | ★      |

### Level 3: Hosts, listings, guests

| #   | Visualisation                                                                                                                                                                           | Encoding                  | Family / course link                                     | Insight it delivers                       | Novelty |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- | -------------------------------------------------------- | ----------------------------------------- | ------- |
| V19 | **Host "map of the market" treemap**: each tile is a host, size = listings, colour = % whole homes                                                                                | area, hue                 | Composition (Wattenberg, Ch 3)                           | A few operators own much of the city      | ★★    |
| V20 | **Occupancy vs price scatter + LOWESS** by room type 🔎                                                                                                                           | position, hue, trend line | Relation (Ch 5-3, LOWESS)                                | Is expensive also busy?                   | ★      |
| V21 | **Calendar heatmap** (GitHub-style, 365 days, % of listings booked) 🔎                                                                                                            | colour value              | Temporal, heatmap                                        | Sell-out dates (NYE, F1, festivals)       | ★★    |
| V22 | **"Too perfect to be true" small multiples** *(optional)*: real long-tailed reviews histogram vs flat price/rating/build-year histograms from `arianazmoudeh`, plus a fee-vs-price scatter as a perfect line | bar length; position      | Distribution + relation; **ethical visualisation** | How to spot synthetic data visually (I-8) | ★★★  |
| V23 | **Amenity price-uplift dumbbell**: median price with vs without each amenity 🔎                                                                                                   | position, connecting line | Comparison                                               | Which amenities "pay"                     | ★★    |
| V24 | **Title-word bars per city** (ranked bars, not a word cloud: size of words is imprecise, Ch 3) 🔎                                                                                 | length                    | Comparison                                               | How cities market themselves              | ★      |

**Coverage check:** comparison (V1, V4, V12, V23, V24, V26) · composition (V6, V14, V18, V19, V25) · relation (V2, V8, V10, V16, V20) · distribution (V5, V7, V11, V17, V22) · spatial (V1, V9, V10, V13, V15–16, V25) · temporal (V3, V4, V11–13, V17, V21) ✔

---

## 6. Storyboard (~6:00)

Arc: **World → Rules → New York → Singapore → Guests → Truth → World.**
Split: **Student A = scenes 0–4 (~3:00)**, **Student B = scenes 5–9 (~3:00)**.

| #  | Scene (user action → what happens)                                                                                                                      | Visuals            | ~Time |
| -- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ----- |
| 0  | Title card "House Rules" + both names; Earth fades in                                                                                                    | text over globe    | 0:10  |
| 1  | **Globe spins**; spikes rise city by city. Hover shows a tooltip.                                                                                  | V1                 | 0:30  |
| 2  | **"Every city writes its own rules."** Globe dims, the regulation scatter assembles, and cities fly into 3 clusters.                               | V2 → V5           | 0:40  |
| 3  | **Click NYC** → fly-in → **Airbnb Skyline** rises among real buildings                                                                     | V9, V10            | 0:45  |
| 4  | **"Then the law changed."** Step the time slider 2019 → 2023 → 2024 → 2026: dots recolour, the histogram morphs into the 30-night wall, the borough timeline draws. Then the survival map: 85% of 2019 listings fade, and survivors glow | V13, V11, V12, V25 (+ V26) | 0:55  |
| — | *Hand-over to Student B*                                                                                                                               |                    |       |
| 5  | **Fly to Singapore** (home audience). The histogram animates 2019 → 2026 as the 3-month gap opens; treemap of hotels & serviced apartments          | V17, V18           | 0:40  |
| 6  | **"Ghost towns."** Back to the globe; market-health bars show the strict cities sitting dormant                                                    | V6                 | 0:25  |
| 7  | **"When the world stopped."** COVID lines collapse, then seasonal clocks spin on the globe (hemisphere flip)                                       | V4, V3             | 0:45  |
| 8  | **"Can you trust the stars, or the data?"** Rating beeswarm → then (optional) the "too perfect" synthetic-data reveal                             | V7, V22            | 0:40  |
| 9  | Pull back to the globe; 3 takeaways; credits & data attribution                                                                                          | V1 reprise         | 0:15  |

Stretch scenes if time allows: V16, V19, V21, V23.

---

## 7. What's novel (for the report, Novelty 20%)

1. **Regulation as the lens.** Rather than "price by neighbourhood", we show how *laws* reshape a market, across 3 regulatory models and 15+ cities.
2. **A natural experiment across 4 snapshots.** NYC 2019 → 2023 → 2024 → 2026, stitched from three Kaggle re-uploads plus Inside Airbnb, including **individual listings tracked over 7 years** by ID (survival map, same-listing change). Singapore 2019 → 2026 likewise.
3. **Seamless globe → city → street camera** in one map engine (no cuts).
4. **"Airbnb Skyline":** data columns extruded among real 3D buildings.
5. **Morphing histogram & the Singapore gap:** laws made visible as distribution shapes.
6. **Seasonal clocks on a globe**, revealing the hemisphere flip at a glance.
7. **Data forensics as story:** visually exposing a popular Kaggle dataset's synthetic columns (ethical visualisation).

---

## 8. Perception & design rules (Ch 3, 6, 7)

- **Encode by data type (Mackinlay/Bertin):** position/length for quantities; hue only for categories (room type, regulation cluster); **sequential** ramps for density; **diverging** only with a meaningful midpoint (e.g. index = 100 in V4).
- **Colour-blind safe** (Ch 6-3): Okabe-Ito for categories, viridis/cividis for ramps, plus redundant direct labels.
- **Pre-attentive pop-out** (Ch 6-1): one highlight colour against grey per scene.
- **Gestalt** (Ch 6-2): proximity/enclosure for panels, direct labels over legends, figure-ground in the skyline (grey city, coloured data).
- **Kosslyn's 8 principles** (Ch 7): one message per scene, ≤ 4 perceptual groups, salience on the insight, lines for time / bars for categories.
- **Honesty:** zero-baseline bars; 3D only for spatial context, never for reading exact values; caption survivorship and missing-price caveats; per-capita rather than raw counts on the globe.
- **Video legibility:** ≥ 24px body / ≥ 36px titles at 1280×720; high contrast; one main chart per scene.

---

## 9. Tech stack (lightweight, static, no backend)

| Layer                       | Choice                                                                                                                 | Why                                                             |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Data prep                   | **Python + pandas** (`uv`) → small JSON/binary files                                                          | Heavy lifting done once; browser loads only a few MB            |
| Globe + city + 3D buildings | **MapLibre GL JS v5** (built-in globe projection) + **OpenFreeMap** tiles (free, no key, building heights) | One engine for globe → city → 3D, so transitions are seamless |
| Map data layers             | **deck.gl** (`HexagonLayer`, `ScatterplotLayer`, `ColumnLayer`)                                            | GPU-fast for 30k+ points, extrusion, animation                  |
| 2D charts                   | **Observable Plot**, with **D3** for animated morphs (V11, V3)                                             | Small and quick; D3 when we need transitions                    |
| Scene control               | Scene state machine + keyboard (`→` / `←` / `space`)                                                           | Smooth, repeatable recording                                    |
| Build                       | **Vite** (vanilla JS or Svelte)                                                                                  | Zero-config dev server, static build                            |
| Recording                   | OBS at 1280×720; narration per person; edit in DaVinci Resolve / CapCut                                               | Meets 720p + own-voice rules                                    |

```
data/            fetch_data.py (Kaggle) + fetch_insideairbnb.py (city list → raw files)
prep/            clean.py → writes web/public/data/*.json
web/             Vite app
  src/scenes/    globe.js, regulation.js, nyc.js, singapore.js, covid.js, ratings.js, forensics.js
  src/charts/    chart helpers
  public/data/   generated aggregates
plan.md
```

---

## 10. Milestones (work back from Friday Week 12, 12:00)

| When     | Milestone                                                                                                    | Owner |
| -------- | ------------------------------------------------------------------------------------------------------------ | ----- |
| Now      | Agree storyboard & city list (§11); split scenes                                                            | Both  |
| +2 days  | `fetch_insideairbnb.py` + `clean.py`: stack cities, FX, population, aggregates; re-check all §4 numbers | B     |
| +4 days  | App skeleton: globe → NYC fly-in, scene stepper, 3D buildings                                               | A     |
| +6 days  | Scenes 1–4 (globe, regulation, skyline, before/after)                                                       | A     |
| +6 days  | Scenes 5–8 (Singapore, ghost towns, COVID/seasons, ratings/forensics)                                       | B     |
| +8 days  | Design pass at 720p; full dry-run at ≤ 6:00                                                                 | Both  |
| +9 days  | Script, record narration (own voices), screen-record, edit                                                   | Both  |
| +10 days | 2-page report (objectives, data, novelty, challenges, tools, refs, contributions)                            | Both  |
| Buffer   | Upload to YouTube (test link), submit report on NTULearn                                                     | Lead  |

---

## 11. Open decisions

1. **City list for the globe.** Suggested 16: NYC, London, Paris, Tokyo, Singapore, Bangkok, Sydney, Cape Town, Rio, Mexico City, Barcelona, Amsterdam, Hong Kong, Lisbon, Rome, Istanbul. Add more from the 120?
2. **Keep the "data forensics" scene (V22)?** Strong novelty/ethics angle, but it needs the extra synthetic `arianazmoudeh` file and costs ~20s.
3. **Request archived NYC/Singapore snapshots from Inside Airbnb?** A [data request](https://insideairbnb.com/data-requests/) could replace the Kaggle re-uploads with complete official files (and fix the Jan 2024 count doubt). Ask early, since replies may take time.
4. **Framework:** vanilla JS (lighter) or Svelte (tidier scene state)?
5. **Partner split:** A = world + NYC (scenes 1–4), B = Singapore + guests + truth (5–8)?

---

## 12. References (starting list)

- Inside Airbnb, *Get the Data*, snapshots Sept 2026 — https://insideairbnb.com/get-the-data (CC BY 4.0)
- Kaggle re-uploads of Inside Airbnb snapshots: Dgomonov, *New York City Airbnb Open Data* (Jul 2019) — https://www.kaggle.com/datasets/dgomonov/new-york-city-airbnb-open-data · godofoutcasts, *New York City Airbnb 2023 Public Data* (Mar 2023) — https://www.kaggle.com/datasets/godofoutcasts/new-york-city-airbnb-2023-public-data · vrindakallu, *New York Dataset* (Jan 2024) — https://www.kaggle.com/datasets/vrindakallu/new-york-dataset · jojoker, *Singapore Airbnb* (Aug 2019) — https://www.kaggle.com/datasets/jojoker/singapore-airbnb
- (Optional, synthetic) A. Azmoudeh, *Airbnb Open Data*, Kaggle — https://www.kaggle.com/datasets/arianazmoudeh/airbnbopendata
- NYC Local Law 18 (Short-Term Rental Registration), NYC Office of Special Enforcement
- Singapore URA / HDB minimum rental period rules
- SC4024 course notes Ch 2–7 (Goh W.B., NTU): Mackinlay ranking (Ch 3), plot families (Ch 5), perception/Gestalt/colour (Ch 6), Kosslyn's principles & ethical visualisation (Ch 7)
- S. M. Kosslyn, *Graph Design for the Eye and Mind*, OUP (2006)
- MapLibre GL JS, deck.gl, Observable Plot, D3 documentation
