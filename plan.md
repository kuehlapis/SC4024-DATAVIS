# House Rules: How Cities Shape Airbnb
*SC4024 Data Visualisation: project plan*

**Idea:** show how city laws reshape Airbnb, using real data from 16 cities and NYC/Singapore over time. Delivered as an interactive app that we screen-record into the graded video.

**Marks we're aiming at:** Visualisations 30% · Techniques 30% · Novelty 20% (+ Presentation 20%).

---

## How we meet the rubric
Each row is a question from the marking criteria (Appendix A). Numbers in brackets are chart numbers (§3).

### Visualisations (30%)
| Rubric asks | How we meet it | Evidence |
|---|---|---|
| **Variety** of chart types covered in the course | 15 chart types across all 4 course families, including every core type in Ch 5 (line, bar, stacked bar, scatter/bubble, heatmap, histogram, violin) and types from Ch 9–15 (horizon graph, parallel coordinates, hierarchical treemap, proportional symbol map, text visualisation, dashboard) | §3 coverage line |
| **Appropriate** for the data | Each chart type matches its data: lines for time (7), 100% stacked bars for a cohort shrinking over snapshots (9), horizon graph for many time series (13), bars for categories (12), histograms for distributions (6, 17), slope chart for before→after shares (10), Lorenz curve for inequality (3), scatter for relationships (2), parallel coordinates for many variables (18), heatmap for two categorical axes (16), treemap for hierarchy (11), diverging bars for word comparison (19) | §3 table |
| **Correct** | Every ✅ number is verified on the real data; limits are stated (clusters are loose: silhouette 0.32; Jan 2024 file is incomplete and excluded from survival; COVID uses reviews of listings still live) | §3 answers · §2 · §4b |
| Visuals **convey the intended message** | Each chart answers one stated question, and each scene carries one message in the "House Rules" story | §3 questions · §6 |
| Considers **human visual perception** | Mackinlay ranking (position/length for numbers), Tufte's lie factor = 1 and high data-ink, no 3D for values (1), pre-attentive highlight (8), Gestalt proximity (2) and figure-ground (4), ColorBrewer colour-blind-safe palettes (3–9 steps), symbols sized by area, bars from zero, ≥ 24px text at 720p | §3 perception rules |
| Course references used **appropriately** | Each chart cites its source: Tufte and Dorling cartogram (1), Wattenberg / squarified treemap (11), Playfair (7), horizon graph (13), parallel coordinates (18), keyword text visualisation (19), Few's dashboard principles (20), violin vs box (15), position on a common scale (17) | §3 reference column |

### Techniques (30%)
| Rubric asks | How we meet it | Evidence |
|---|---|---|
| Effective **animation** | Morphing histograms with a "ghost" of the previous state (6), slope lines growing from 2019 to 2026 values (10), staged reveals (1, 2), fade-out of vanished listings (8) | §4 |
| Effective **sequencing** | Fixed story order following Shneiderman's mantra: overview (globe) → zoom and filter (city, slider) → details on demand (tooltips) | §6 · §4 |
| Effective **interactivity** | All 7 of Yi et al.'s interaction types (§4a), including brushing and linking (2 ↔ 18), time slider (5), drill-down treemap (11), tooltips | §4a |
| **Technical sophistication** | Five analysis methods: k-means clustering, bunching analysis, Gini/Lorenz concentration, cohort survival via record linkage, text comparison of listing descriptions (§4b); four datasets stitched into one timeline; animated linked views (plus 3D map design, §7) | §4 · §4b |
| **Competency with tools** | Python + pandas + scikit-learn pipeline; MapLibre + D3 app; tools named in the report | §7 · §8 |
| **Transitions** that make the story easy to follow | Staged animated transitions (Heer & Robertson: one change at a time); each scene morphs or flies into the next instead of cutting; annotations mark key events (law passed, enforced, COVID) | §4 · §6 |
| Exploit the **medium** (colour, animation, sound) | Purposeful colour (one highlight per scene), animation throughout, background music + sound cues | §4 |

### Novelty (20%)
| Rubric asks | How we meet it | Evidence |
|---|---|---|
| **Novel features** in the visualisation | "Aligned at the law" histograms (17); Rulebook heatmap (16); NYC Lorenz curves bending over time (3); clusters forming from data, explained by parallel coordinates (2, 18); survival stacked bars + map (8, 9); "Two vocabularies" text chart (19); seasonal clocks (14) | §5 |
| **Originality in the visualisation approach** | Research methods (clustering, bunching, Gini, cohort survival, text comparison) applied to Airbnb across 16 cities and 4 NYC snapshots | §4b · §5 |
| **Originality in how the message is communicated** | One "House Rules" story told from globe to street (§7), instead of a gallery of separate charts; numbers and listing text point to the same conclusion | §6 · §7 |
| **Not imitating others** on the same data | We avoid the usual "price by neighbourhood" charts; we cite Inside Airbnb's own NYC law analysis and claim the visual method and cross-city view as ours | §5 |
| **Highlighted in the report** | Report lists each novelty claim with one number as proof (e.g. "only 15% of 2019 NYC listings survive") | §8 step 5 |

---

## 1. Assignment essentials
- **Video:** ≤ 6 min, ≤ 720p, on YouTube, named by group no. Starts with title + both names; each narrates their own part in their own voice (~3 min each).
- **Report:** ≤ 2 pages, ≥ 11pt, on the template. Highlight novelty, techniques, tools and who did what.
- **Deadline:** Friday Week 12, 12 noon.

---

## 2. Data (✅ downloaded to `data/raw/`)
- **Inside Airbnb, Sept 2026:** 16 cities (listings, review dates, neighbourhood shapes).
- **Kaggle re-uploads of older Inside Airbnb snapshots:** NYC Jul 2019, Mar 2023, Jan 2024; Singapore Aug 2019.
- **Not used:** Kaggle `arianazmoudeh/airbnbopendata`. Its price, rating and build-year columns appear synthetic (e.g. service fee is exactly 20% of price on every row), which is why we chose Inside Airbnb. One sentence on this goes in the report.

---

## 3. Visualisations (30%)
**Big question:** do city rules change what Airbnb looks like? Each chart answers one question; ✅ = confirmed in the data.

| # | Chart | Question → answer | Course reference |
|---|---|---|---|
| 1 | **Proportional circle map** | How big is each city's market? ✅ London 92k, Singapore 3k | Ch 11 symbol map |
| 2 | **Bubble scatter** | Does the data itself sort cities by their laws? ✅ k-means finds 3 groups | Ch 5-3 bubble plot |
| 3 | **Lorenz curves** | Did the law bring back ordinary hosts? ✅ No: Gini 0.22 → 0.43 | Distribution, beyond slides |
| 4 | **Density map** | Where do NYC's Airbnbs cluster? ✅ Manhattan 46%, Brooklyn 34% | Ch 5-3 binning |
| 5 | **Time-slider dot map** | Did the law change the market? ✅ listings vanish, switch to 30+ nights | Ch 2 spatial/temporal |
| 6 | **Survival map & bars** | What happened to 2019 listings? ✅ 15% survive; 92% are long-stay | Ch 5-2 stacked bar, Ch 6-1 fade |
| 7 | **Singapore slope chart** | What did the 3-month rule do? ✅ 3 months + grew 9% → 49% | Ch 3 slope chart |
| 8 | **Hierarchical treemap** | Who's left? ✅ hotels & serviced apartments | Ch 12 squarified treemap |
| 9 | **Aligned at the law** | Do hosts comply at exactly the minimum? ✅ yes: spikes at 0 | Ch 5-4 histogram |
| 10 | **Two vocabularies** | Do listings read like homes or rentals? ✅ "furnished" vs "hotel" | Ch 15 text visualisation |
| 11 | **Derived scatter** | Do rule strength and ghost ratio correlate? ✅ straight-line pattern | derived feature mapping |
| 12 | **Dead listings** | Do strict rules leave dead listings? ✅ SG 28% active vs Tokyo 83% | Ch 5-2 stacked bar |
| 13 | **COVID horizon** | Who did COVID hit hardest? ✅ Amsterdam 1% vs Singapore 26% | Ch 9 horizon graph |
| 14 | **Dashboard** | What did we learn? | Ch 14 magazine-style dashboard |
|---|---|---|---|
| 1 | **Proportional circle map of cities** on an equal-area world map (all 16 visible at once; replaced the spinning globe, which hid half the cities): circle area = number of listings, colour = regulation group (from chart 2's k-means); circles nudged apart where they overlap (Europe) | How big is each city's market, and what rules does it live under? ✅ London 92k and Paris 77k down to Singapore 3k; colours preview the 3 groups | Ch 11 symbol map / Dorling cartogram · Ch 8.1 Tufte (no 3D for values) |
| 2 | **Bubble scatter with data-found clusters**: licence % vs 30+ nights %, coloured by k-means group | Does the data itself sort cities by their laws? ✅ k-means finds 3 groups: **open** (London, Rio, Cape Town, Mexico City, Bangkok), **minimum-stay** (NYC, Singapore, Hong Kong, Istanbul), **licence** (Amsterdam, Paris, Lisbon, Rome, Sydney, Tokyo, Barcelona). Loose (silhouette 0.32) | Ch 5-3 bubble plot (size by area) · Gestalt proximity |
| 3 | **Lorenz curves**: NYC, animated across the 4 snapshots | Did the law bring back ordinary hosts? ✅ **No**: Gini 0.22 → 0.43; top 1% of hosts went from 10% → 24% of listings; single-listing hosts 66% → 43% | Distribution, beyond the slides · Kosslyn information changes |
| 4 | **Density map** of NYC (hexagon columns) | Where do NYC's Airbnbs cluster? ✅ Manhattan 46% and Brooklyn 34% of 2026 listings; top areas Bedford-Stuyvesant, Midtown, Williamsburg, Hell's Kitchen | Ch 5-3 binning · Ch 6-2 figure-ground |
| 5 | **Time-slider dot map**, NYC 2019 → 2026 | Did the law change the market? ✅ listings vanish; the rest switch to 30+ nights | Ch 2 spatial/temporal · Ch 11 point distribution map |
| 6 | **Morphing histogram**: minimum nights, with a faint ghost of the previous snapshot | ✅ 9% (2019) → 47% (Mar 2023) → 81% (Sept 2026) need 30+ nights: the "30-night wall". (The 85% sometimes quoted is the incomplete Jan 2024 file) | Ch 5-4 histogram (1-night bins) · Ch 8.2 animation is weak for comparison, so keep the old state visible |
| 7 | **Borough timeline** (line chart) | Did hosts move before enforcement? ✅ yes, ~half by Mar 2023; Manhattan first | Ch 5-1 line chart · Playfair (Ch 3) · Ch 9 linear time |
| 8 | **Survival map**: 85% fade, 15% glow | What happened to 2019 listings? ✅ only 15% survive | Ch 6-1 pre-attentive pop-out · Kosslyn salience |
| 9 | **Survival 100% stacked bars**: one bar per snapshot (all 48,895 July 2019 listings), split still listed 30+ nights / shorter / gone; a dashed line joins the listed tops; gaps say how much went and how long it took | How fast did 2019 listings disappear? ✅ 100% → 32% (2023) → 15% (2026); 68% gone in 3.7 years, 17% more in 3.5; survivors at 30+ nights 9% → 22% → 14% of the cohort (92% of survivors) | Ch 5-2 stacked bar chart · Gestalt connectedness (Ch 6-2) · staged transitions |
| 10 | **Singapore slope chart**: one line per minimum-stay band from its Aug 2019 share (left axis) to its Sept 2026 share (right axis); listing counts under each date | What did the 3-month rule do? ✅ 3 months + grew 9% → 49%; 1–4 weeks 16% → 2%; 30–89 nights 6.8% → 0.5% | Ch 3 slope chart (Ben Fry) · Ch 9 slopegraph |
| 11 | **Hierarchical treemap**: Singapore room type → property type, click to drill down | Who's left? ✅ hotels & serviced apartments | Ch 12 squarified treemap · Wattenberg's Map of the Market (Ch 3) |
| 12 | **100% stacked bars**: active / dormant / never reviewed | Do strict rules leave dead listings? ✅ Singapore 28% active vs Tokyo 83% | Ch 5-2 stacked bar · ordered colour ramp |
| 13 | **COVID horizon graph**: one thin row per city, monthly reviews as % of 2019 | Who did COVID hit hardest? ✅ Amsterdam 1% of 2019 vs Singapore 26%. Caption: "reviews of listings still live today" | Ch 9 horizon graph (many series in little height, readable at 720p) |
| 14 | **Seasonal "clocks"** (radial) | When is each city busiest? ✅ hemispheres flip; Singapore flat | Ch 9 radial time (Nightingale's rose) · Kosslyn compatibility (months are a cycle) |
| 15 | **Rating violins** | Do ratings mean anything? ✅ median 4.7–4.9 everywhere | Ch 5-4 violin vs box plot |
| 16 | **"Rulebook" heatmap**: cities × minimum-stay band | Does each city's law leave its own fingerprint? ✅ the most common stay sits at each city's legal threshold: NYC **30** nights (78%), Singapore **92** (45%), Istanbul **100** (33%), Hong Kong **28–30** (37%), Barcelona **31–32** (38%); open cities stay at 1–6 | Ch 5-3 heatmap (sequential colour + legend) |
| 17 | **"Aligned at the law" histograms**: each minimum-stay city's histogram shifted so 0 = its own legal minimum | Do hosts comply at exactly the minimum? ✅ yes: spikes stack at 0. NYC: 30 nights has **20× more listings than its neighbours (2019) → 272× (2026)** | Ch 5-4 histogram · Ch 3 position on a common scale (Mackinlay's top channel) |
| 18 | **Parallel coordinates**: 16 cities across the 4 k-means scores, coloured by cluster; brush an axis to highlight those cities in chart 2 too | Why did the clusters form? Shows which scores separate each group | Ch 10 parallel coordinates · Ch 8.2 brushing and linking |
| 19 | **"Two vocabularies"**: diverging bar chart of words over-represented in NYC 30+ night descriptions vs short stays | Do the listings read like homes or like rentals? ✅ 30+ nights: "furnished" 15.2% vs 3.1%, "month" 2.6% vs 0.4%, "Blueground" 2.5% vs 0% (also "rent", "utilities", "managed"). Short stays: "hotel" 17.7% vs 2.7%, "iconic" 9.2% vs 1.5% (also "Broadway", "boutique", "suites") | Ch 15 keyword-based text visualisation (bars, not a word cloud, so sizes are comparable) |
| 20 | **Summary dashboard** (closing scene): 3 key numbers + mini versions of 3, 16, 17 on one screen | What did we learn? | Ch 14 magazine-style dashboard (Bach et al.) · Few's principles (one screen, no clutter) |

**Chart 16 design:**
- **Rows:** 16 cities, grouped by regulation type.
- **Columns:** `1 | 2–6 | 7–27 | 28–29 | 30 | 31–32 | 33–89 | 90–99 | 100–364 | 365+`, chosen so each legal threshold gets its own column.
- **Colour:** % of the city's listings in that band, light → dark.
- **Annotations:** each hot cell labelled with its rule.
- Check the Istanbul, Hong Kong, Barcelona and Sydney laws before narrating.
- Barcelona (13%) and Singapore (6%) have missing minimum stays, so their percentages exclude those listings.

**Coverage:** all 4 course families: comparison (1, 7, 10, 13, 19), composition (8, 9, 11, 12), relation (2, 4, 5, 16, 18), distribution (3, 6, 15, 17).
**Perception rules (Ch 3, 6, 7, 8.1):** position/length for numbers, hue only for categories, ColorBrewer colour-blind-safe palettes with 3–9 steps, no red for "good" (red can read as luck/prosperity to an Asian audience, so we use it only for loss), lie factor = 1 (symbols scaled by area, bars from zero), high data-ink (no chart junk), one highlight colour per scene, one message per scene, text ≥ 24px at 720p.
**Not used, on purpose:** neighbourhood choropleth (large areas look more important, Ch 11), word cloud (sizes hard to compare, Ch 15), network graph (repeats the concentration point, Ch 13).

---

## 4. Techniques (30%)
| Technique | Where |
|---|---|
| **Morphing transitions** (a chart animates between states) | Chart 6 steps through snapshots; chart 10's slope lines grow from 2019 to 2026; Lorenz curve bends (3); histograms slide into alignment (17) |
| **Ghost of previous state** | Chart 6 keeps a faint outline of the last snapshot, so viewers compare rather than remember |
| **Staged transitions** (Heer & Robertson) | Every animation changes one thing at a time: move first, then morph, then recolour |
| **Time slider** | Chart 5 (2019 → 2023 → 2024 → 2026) |
| **Linked views** (one control updates several charts) | Slider drives charts 5, 6 and 7 together |
| **Brushing and linking** | Brush an axis in 18 → the same cities light up in 2 |
| **Highlight & fade** (pre-attentive pop-out) | Chart 8 survivors glow; strict cities highlighted in chart 12 |
| **Staged reveal** (build up step by step) | Cities appear one by one (1); heatmap fills row by row (16); cities drift into their k-means clusters (2) |
| **Annotations** | "Law passed" / "Enforced" markers (7); rule labels on hot cells (16); COVID callouts (13) |
| **Tooltips, click to drill down** | Every chart; click a city → its scene; click a treemap block → its sub-types (11) |
| **Narrative sequencing** | Keyboard-stepped scenes in a fixed story order (§6), following Shneiderman's mantra |
| **Sound** | Background music + cues on key moments (in the edit) |

### 4a. Interaction design (Ch 8.2)
Yi et al.'s 7 interaction types, each used at least once:
| Type | Meaning | Our feature |
|---|---|---|
| Select | mark something as interesting | Click a city (1) |
| Explore | show something else | Pan and zoom the map (4, 5) |
| Reconfigure | show a different arrangement | Histograms slide into alignment (17); sort heatmap rows (16) |
| Encode | show a different representation | Switch colour between regulation group and listing count (1) |
| Abstract / elaborate | show more or less detail | Globe → city → street; treemap drill-down (11); tooltips |
| Filter | show something conditionally | Time slider (5); brush an axis (18) |
| Connect | show related items | Linked views (5–7); brushing and linking (2 ↔ 18) |

### 4b. Analysis techniques (the depth behind the charts)
| Method | What it does, in plain words | Result | Chart |
|---|---|---|---|
| **K-means clustering** | Groups cities whose 4 scores (licence %, 30+ nights %, % from 10+-listing hosts, % active) are most alike, without telling it about laws | The 3 groups match the laws; loose fit (silhouette 0.32), stated openly | 2, 18 |
| **Bunching analysis** | Compares listings at exactly the legal minimum with the neighbouring values (e.g. 28, 29, 31, 32 nights) to measure the law's pull | NYC: 20× (2019) → 272× (2026) | 17 |
| **Gini coefficient & Lorenz curve** | Measures how unequally listings are spread across hosts (0 = equal, 1 = one host owns all) | NYC Gini 0.22 → 0.43; top 1% of hosts 10% → 24% | 3 |
| **Cohort survival via record linkage** | Matches 2019 listing IDs in later snapshots to see which still exist | 32% (2023) → 15% (2026). The Jan 2024 file shows 11.6%, *below* 2026, evidence it's incomplete, so it's excluded from survival | 8, 9 |
| **Text comparison** | Share of listing descriptions containing each word, 30+ night listings vs short stays; keep words with the biggest gap | 30+ nights read like monthly rentals ("furnished", "utilities", "Blueground"); short stays read like hotels | 19 |

Listing *titles* were too short and generic to show a signal (1.3% → 1.9% for "monthly"/"furnished"), so we use the full descriptions.

---

## 5. Novelty (20%)
1. **Regulation as the lens:** cities compared by how their laws shape Airbnb, not the usual "price by neighbourhood".
2. **Data-found regulation types:** k-means groups 16 cities into the same 3 types the laws predict; parallel coordinates show why.
3. **Bunching at the legal line:** "aligned at the law" histograms show hosts comply at *exactly* the minimum, across cities (272× excess at 30 nights in NYC).
4. **The counter-intuitive climax:** NYC's law didn't bring back ordinary hosts; it concentrated the market (Gini 0.22 → 0.43).
5. **Two kinds of evidence, one conclusion:** the listings' own words confirm the takeover: 30+ night listings read like furnished monthly rentals ("furnished" 5× more common).
6. **Listings tracked over 7 years** across 4 stitched snapshots: survival stacked bars and map.
7. **Laws visible as distribution shapes:** NYC's 30-night wall, Singapore's empty gap, the Rulebook heatmap.
8. **Seasonal clocks** showing the hemisphere flip at a glance.

Inside Airbnb has published its own analysis of NYC's law, so we claim novelty for the **visual method and cross-city view**, and cite them.

---

## 6. Storyboard (~6 min)
| Scene | Story | Charts | Time |
|---|---|---|---|
| 0 | Title + names | — | 0:10 |
| 1 | Where Airbnb is | 1 | 0:30 |
| 2 | "Every city writes its own rules": Rulebook heatmap → histograms align at the law → cities cluster into 3 types (brush parallel coordinates to see why) | 16, 17, 2, 18 | 1:00 |
| 3 | Into New York | 4 | 0:30 |
| 4 | "Then the law changed": slider 2019 → 2026, survival, then the twist: the Lorenz curve shows operators took over, and the listings' own words agree | 5–9, 3, 19 | 1:15 |
| 5 | Singapore's 3-month rule | 10, 11 | 0:40 |
| 6 | "Ghost towns" | 12 | 0:25 |
| 7 | "When the world stopped" | 13, 14 | 0:30 |
| 8 | "Can you trust the stars?" | 15 | 0:30 |
| 9 | Summary dashboard: 3 takeaways + credits | 20 | 0:15 |

**Total:** 5:45. **Split:** Yao Sheng = charts 1–10 (~3:00), Shania = charts 11–20 (~3:00). Script: `script.md`.
**Takeaways:** (1) laws leave visible fingerprints: hosts comply at exactly the legal minimum; (2) strict rules shrink markets but leave ghost listings; (3) strict rules didn't bring back ordinary hosts: in NYC, operators took over.

**Cause vs pattern:** cross-city findings are worded as "cities with X rules show Y"; only NYC and Singapore (before/after) support "the law changed Y".

---

## 7. Design plan (look & feel, not the core)
These shape *how* the charts are presented; the charts above work without them.
- **Rotating globe** (orthographic projection) as the stage for chart 1; city maps use Web Mercator (Ch 11).
- **Continuous fly-in** from globe to city (no cuts).
- **3D "Airbnb Skyline"**: chart 4's columns rising among real buildings.
- 3D is for context only (Tufte, Ch 8.1); exact values always come in a 2D chart.
- Tools if we build it: MapLibre + OpenFreeMap (map, 3D buildings), D3 (charts, `.transition()` for staged animation, brushing), Vite (app), OBS (recording).

---

## 8. Next steps
1. `prep/clean.py`: combine the data, run the §4b methods (pandas + scikit-learn), re-check every ✅ number. ✅ Done for charts 1–20 (writes `app/data/`); app in `app/` (D3, no build step).
2. Build the charts in story order; add techniques per §4. ✅ All 20 built, in five acts (rules, New York, Singapore, rulebook, side effects) plus a closing dashboard. Chart 19 is back-to-back bars (Ch 5-1 + Ch 15), not diverging bars, which are not in the course notes. Legal minimums used in chart 17 (NYC 30, Singapore 92 = 3 months, Istanbul 100, Hong Kong 28, Barcelona 32) checked Nov 2026; sources in prep/clean.py.
3. Timed script (2–3 sentences per scene) + one rehearsal.
4. Record (own voices), edit with music, dry run ≤ 6:00.
5. Write the report around §3–§5, including the one-sentence data-selection note (§2).

**Open decisions:** confirm the A/B split; check what Blueground is before naming it in the narration.

---

## 9. References
- Inside Airbnb, *Get the Data* (Sept 2026), https://insideairbnb.com/get-the-data (CC BY 4.0)
- Kaggle: `dgomonov/new-york-city-airbnb-open-data` (NYC 2019) · `godofoutcasts/new-york-city-airbnb-2023-public-data` (NYC 2023) · `vrindakallu/new-york-dataset` (NYC 2024) · `jojoker/singapore-airbnb` (SG 2019)
- NYC Local Law 18; Singapore URA/HDB minimum rental periods
- SC4024 course notes Ch 2–15 (Goh W.B., NTU); S. M. Kosslyn, *Graph Design for the Eye and Mind* (2006)
- As cited in the course notes: E. Tufte (data-ink, lie factor); B. Shneiderman (visual information-seeking mantra); J. S. Yi et al. (7 interaction types); J. Heer & G. Robertson (animated transitions); S. Few and B. Bach et al. (dashboard design)
