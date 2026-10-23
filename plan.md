# House Rules: How Cities Shape Airbnb
*SC4024 Data Visualisation: project plan*

**Idea:** an interactive web app (rotating globe → fly into a city → 3D streets) that shows how city laws reshape Airbnb. We click through it while screen-recording, and the recording becomes the graded video.

---

## 1. The assignment
- **Video:** ≤ 6 min, ≤ 720p, on YouTube, named by group no. Starts with **title + both names**; each of us narrates **our own part in our own voice** (~3 min each).
- **Report:** ≤ 2 pages (≥ 11pt) on the template. Covers objectives, data, novelty, technical challenges, tools, references, and who did what.
- **Deadline:** Friday Week 12, 12 noon. The group lead submits.
- **Marks:** Visualisations 30% · Techniques (animation, interaction) 30% · Novelty 20% · Presentation 20%.
- **Rule of thumb:** big text, one message per scene, readable at 720p.

---

## 2. The data (✅ downloaded to `data/raw/`, 813 MB)
| Dataset | What it is | Used for |
|---|---|---|
| **Inside Airbnb, Sept 2026**, 16 cities | Listings, review dates and neighbourhood shapes for NYC, London, Paris, Tokyo, Singapore, Bangkok, Sydney, Cape Town, Rio, Mexico City, Barcelona, Amsterdam, Hong Kong, Lisbon, Rome, Istanbul (~550k listings) | Everything about today |
| **Kaggle: NYC Jul 2019, Mar 2023, Jan 2024** | Older Inside Airbnb snapshots re-uploaded to Kaggle | NYC before/after its 2023 law |
| **Kaggle: Singapore Aug 2019** | Same, for Singapore | Singapore before/after |
| **Exchange rates** (✅ `fx_usd.csv`) | USD rate on each snapshot date | Comparing prices |
| **City population** (⏳ to type in) | 16 rows | Listings per 1,000 residents |
| *Optional:* Kaggle `arianazmoudeh` NYC | A popular file whose price, rating and build-year columns are **fake** | Only the "too perfect" scene |

**How it's combined:** Python stacks the cities, links NYC snapshots by listing ID, converts prices to USD, and outputs small summary files for the app.

**Download scripts:** `data/fetch_insideairbnb.py` (cities + exchange rates) and `data/fetch_data.py` (Kaggle).

**Watch-outs:**
- Prices are in local currency even though they show "$".
- Some listings have no price (up to 44% in Paris).
- The Jan 2024 NYC file may be filtered (20,758 rows), so use its percentages, not its count.
- Review files only include listings that still exist, so old years are undercounted.

No data request to Inside Airbnb: free downloads only.

---

## 3. Questions we answer (✅ = confirmed in the data)
**Big question: do city rules change what Airbnb looks like, and can you see it in the data? Yes.**

| Question | Answer |
|---|---|
| Do cities with different laws look different? | ✅ Three groups: **licence cities** (Amsterdam 96% licensed), **minimum-stay cities** (NYC 81% need 30+ nights), **open cities** (Rio, Cape Town ~0% licensed, ~1% 30+ nights) |
| Is Airbnb run by ordinary hosts or businesses? | ✅ Depends on the rules: Amsterdam 3% of listings from 10+-listing hosts vs Hong Kong 63% |
| Did NYC's 2023 law change the market? | ✅ 30+ night minimums: **9% (2019) → 47% (Mar 2023) → 85% (Jan 2024) → 81% (2026)** |
| Did hosts change before enforcement? | ✅ Yes: about half had switched by March 2023, 6 months early. Manhattan moved first |
| What happened to 2019's NYC listings? | ✅ **Only 15% still exist**, and of those, **12.7% → 92%** now need 30+ nights |
| How did Singapore's 3-month rule shape its market? | ✅ 7,907 → 3,208 listings. Short stays fell from 84% to 48%, and almost nothing sits between 30 and 89 nights (0.5%) |
| Do strict rules leave dead listings? | ✅ Active in the last year: Singapore 28%, NYC 36% vs Tokyo 83% |
| Which cities did COVID hit hardest? | ✅ April 2020 vs 2019: Amsterdam 1%, Paris 2% vs Singapore 26%, Sydney 21% |
| When is each city busiest? | ✅ London July, Sydney & Rio November (hemispheres flip); Singapore barely changes |
| Do ratings mean anything? | ✅ Barely: the median is 4.7–4.9 everywhere |
| Where is Airbnb densest relative to population? | ⏳ Needs the population table |

---

## 4. Storyboard (~6 min)
**World → Rules → New York → Singapore → Guests → Truth → World**

| Scene | What happens | Charts | Time |
|---|---|---|---|
| **Student A** | | | |
| 0 | Title + names over the Earth | — | 0:10 |
| 1 | Globe spins; a spike rises for each city | 1 | 0:30 |
| 2 | "Every city writes its own rules": cities group into 3 clusters | 2, 3 | 0:40 |
| 3 | Click NYC → fly in → the Airbnb Skyline rises among real buildings | 4 | 0:45 |
| 4 | "Then the law changed": step 2019 → 2026; most 2019 listings fade away | 5–9 | 0:55 |
| **Student B** | | | |
| 5 | Fly to Singapore: the 3-month gap opens | 10, 11 | 0:40 |
| 6 | "Ghost towns": strict cities sit dormant | 12 | 0:25 |
| 7 | "When the world stopped": COVID drop, then seasonal clocks | 13, 14 | 0:45 |
| 8 | "Can you trust the stars, or the data?" | 15, (16) | 0:40 |
| 9 | Back to the globe: 3 takeaways + credits | 1 | 0:15 |

**Takeaways:** (1) laws leave visible fingerprints in the data, (2) strict rules shrink markets but leave ghost listings, (3) rules decide whether locals or businesses host.

---

## 5. The 16 charts and their course references
| # | Chart | Shows | Course reference |
|---|---|---|---|
| 1 | **Spike globe** (3D) | Listings per resident; colour = % whole homes | Ch 3 length encoding · Ch 7 3D caution → exact values come in chart 2 |
| 2 | **Bubble scatter**: licence % vs 30+ nights % | The 3 regulation groups | Ch 5-3 bubble plot (size by area) · Ch 6-2 Gestalt proximity |
| 3 | **Ranked dot plot**: % from 10+-listing hosts | Amsterdam 3% vs Hong Kong 63% | Ch 3 dot plot · Ch 5-1 sorted order |
| 4 | **Airbnb Skyline**: 3D density columns among real buildings | Where NYC's Airbnbs cluster | Ch 5-3 binning · Ch 6-2 figure-ground |
| 5 | **Time-slider dot map** | Listings vanish and switch to 30+ nights | Ch 2 spatial/temporal · Ch 7 information changes |
| 6 | **Morphing histogram**: minimum nights | The "30-night wall" forms | Ch 5-4 histogram (1-night bins) |
| 7 | **Borough timeline** (line chart) | Manhattan moved first; all reach ~80–90% | Ch 5-1 line chart · Playfair (Ch 3) |
| 8 | **Survival map**: 85% fade, 15% glow | Few 2019 listings survive | Ch 6-1 pre-attentive pop-out · Ch 7 salience |
| 9 | **Dumbbell chart**: same listings 2019 vs 2026 | Survivors 12.7% → 92% | Fry's slope chart (Ch 3) |
| 10 | **Singapore histogram**, 2019 → 2026 | The 30–89-night gap | Ch 5-4 histogram |
| 11 | **Treemap**: Singapore property types | Hotels & serviced apartments dominate | Wattenberg's Map of the Market (Ch 3) |
| 12 | **100% stacked bars**: active / dormant / never reviewed | Ghost markets | Ch 5-2 stacked bar · ordered colour ramp |
| 13 | **COVID small multiples** (lines) | Who collapsed, who held up | Ch 5-1 line chart + smoothing |
| 14 | **Seasonal "clocks"** (radial) | Busiest months; hemisphere flip | Beyond the slides; justified by Kosslyn compatibility (months are a cycle) |
| 15 | **Rating violins** | Everyone is 4.8+ | Ch 5-4 violin vs box plot |
| 16 | *(optional)* **"Too perfect" histograms** | Spotting fake data | Ch 5-4 · ethical visualisation |

**Coverage:** all 4 course families: comparison (1, 3, 7, 9, 13), composition (8, 11, 12), relation (2, 4, 5), distribution (6, 10, 15, 16).
**Stretch (if time):** sub-score **heatmap** (recommended: the one course chart type we're missing), neighbourhood choropleth, price-vs-occupancy scatter with LOWESS.

**Techniques (13):** animated camera fly-ins, 3D, staged reveals, morphing charts, time slider, tooltips, click-to-zoom, filters, linked views, highlight & fade, small multiples, annotations, keyboard-driven scenes.

---

## 6. What's novel (for the report)
1. **Regulation as the lens** across 16 cities, not the usual "price by neighbourhood".
2. **NYC across 4 real snapshots**, with individual listings tracked over 7 years by ID.
3. **One continuous camera** from globe to street.
4. **Airbnb Skyline** among real 3D buildings.
5. **Laws visible as histogram shapes** (NYC's 30-night wall, Singapore's gap).
6. **Seasonal clocks on a globe.**
7. *(optional)* **Exposing a popular dataset's fake columns.**

---

## 7. Design rules (Ch 3, 6, 7)
- Position/length for numbers; colour hue only for categories; light-to-dark ramps for amounts.
- Colour-blind-safe palettes, plus direct labels.
- One highlight colour against grey per scene.
- One message per scene, at most ~4 groups to compare.
- Bars start at zero; 3D only for the overview, never for reading exact values; caption data caveats.
- Text ≥ 24px (titles ≥ 36px) at 1280×720.

---

## 8. Tools
- **Data:** Python + pandas (`uv`).
- **Globe, map & 3D buildings:** MapLibre GL JS + OpenFreeMap tiles (free, no key).
- **Map data layers:** deck.gl.
- **Charts:** Observable Plot, with D3 for animations.
- **App:** Vite, keyboard-driven scenes.
- **Recording:** OBS at 720p; edit in DaVinci Resolve or CapCut.

```
data/   fetch scripts + raw/ (downloaded, not in git)
prep/   clean.py → small JSON files for the app
web/    the app (one file per scene)
```

---

## 9. Next steps
| Step | What | Who |
|---|---|---|
| 1 | Settle the open decisions below | Both |
| 2 | `prep/clean.py`: clean, combine, add population, re-check the numbers above | B |
| 3 | App skeleton: globe → NYC fly-in, scene stepper, 3D buildings | A |
| 4 | Scenes 1–4 | A |
| 5 | Scenes 5–8 | B |
| 6 | Design pass + full dry run at ≤ 6:00 | Both |
| 7 | Record narration (own voices) + edit | Both |
| 8 | Write the 2-page report | Both |
| 9 | Upload to YouTube, test the link, submit | Lead |

**Open decisions:**
1. Keep all 16 cities?
2. Keep the optional "too perfect" scene (~20 s)?
3. Plain JavaScript or Svelte for the app?
4. Confirm the split: A = scenes 1–4, B = scenes 5–8 + data pipeline.

---

## 10. References
- Inside Airbnb, *Get the Data* (Sept 2026), https://insideairbnb.com/get-the-data (CC BY 4.0)
- Kaggle re-uploads of Inside Airbnb: `dgomonov/new-york-city-airbnb-open-data` (NYC 2019) · `godofoutcasts/new-york-city-airbnb-2023-public-data` (NYC 2023) · `vrindakallu/new-york-dataset` (NYC 2024) · `jojoker/singapore-airbnb` (Singapore 2019)
- *(Optional)* `arianazmoudeh/airbnbopendata` (synthetic NYC)
- Exchange rates: European Central Bank via Frankfurter API
- NYC Local Law 18 (short-term rental registration); Singapore URA/HDB minimum rental periods
- SC4024 course notes Ch 2–7 (Goh W.B., NTU); S. M. Kosslyn, *Graph Design for the Eye and Mind* (2006)
- MapLibre GL JS, deck.gl, Observable Plot, D3, OpenFreeMap
