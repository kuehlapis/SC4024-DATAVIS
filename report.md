# House Rules: How Cities Shape Airbnb
**SC4024 Data Visualisation · Group 56 · Ong Yao Sheng, Shania Ooi**
Video: [YouTube link]

## 1. Objectives
Cities regulate Airbnb in different ways: licences, minimum stays, registration. Our video asks one question: **do those rules actually change what Airbnb looks like, and who it serves?** It is told as one story in three acts. Act 1 compares 16 cities. Act 2 follows New York before and after its 2023 law. Act 3 tests the finding on Singapore's stricter 3-month rule. Cross-city findings are worded as patterns ("cities with X rules show Y"); only the before-and-after cases are worded as effects of a law.

## 2. Dataset
- **Inside Airbnb** (Sept 2026): listings, review dates and neighbourhood boundaries for 16 cities (about 520k listings).
- **Archived Inside Airbnb snapshots on Kaggle:** New York (Jul 2019, Mar 2023, Jan 2024) and Singapore (Aug 2019). These let us follow the same listing IDs for 7 years.
- **Rejected:** the popular Kaggle "Airbnb Open Data" (NYC) set. Its price, rating and fee columns appear synthetic (the service fee is exactly 20% of the price on every row).
- **Known gap:** the Jan 2024 NYC file is incomplete (it shows fewer 2019 survivors than 2026 does), so it is marked with an asterisk and left out of the survival analysis.

## 3. Visualisations and story (charts 1–10, Yao Sheng)
| # | Chart (course link) | Question → answer |
|---|---|---|
| 1 | Proportional circles on an equal-area world map (Ch 11; Dorling) | How big is each market? London 92k → Singapore 3k |
| 2 | Bubble scatter + k-means groups (Ch 5-3) | Does the data sort cities by law? Yes: open, minimum-stay, licence (silhouette 0.32) |
| 4 | Hexbin density map (Ch 5-3, 11) | Where are NYC's listings? Manhattan 46%, Brooklyn 34% |
| 5–7 | Dot map + histogram + borough lines, one slider (Ch 8.2, 9) | Did the law change NYC? 30+ night listings 9% → 47% → 81% |
| 8–9 | Survival point distribution map + 100% stacked bars per snapshot (Ch 11, 6-1, 5-2) | What happened to 2019 listings? Only 15% survive; 92% of survivors now need 30+ nights |
| 3 | Lorenz curves (distribution) | Did ordinary hosts come back? No: Gini 0.22 → 0.43; top 1% of hosts 10% → 24% of listings |
| 10 | Slope chart of stay bands (Ch 3 Fry's slope chart; Ch 9 slopegraph) | What does a 3-month rule do? 3 months + grows 9% → 49%; 30–89 nights 6.8% → 0.5% |
| 11 | Squarified treemap with drill-down (Ch 12, 8.2) | Who still rents short stays in Singapore? Under a week: 86% hotels, hostels and serviced apartments |
| 16 | Heatmap, cities × minimum-stay band (Ch 5-3) | Does each law leave a fingerprint? Every minimum-stay city peaks in its legal band (NYC 30 nights: 78%) |
| 17 | Histograms aligned at the legal minimum, small multiples (Ch 5-4, 10) | Do hosts stop at the line? Spikes at 0, almost nothing just below (NYC 79% at 30–32) |
| 18 | Parallel coordinates with brushing (Ch 10, 8.2) | Why three groups? Licence share and activity split them; big-host share does not |
| 19 | Keyword text visualisation as back-to-back bars (Ch 15, 5-1) | Homes or rentals? 30+ nights: "furnished" 15% vs 3%; short stays: "hotel" 18% vs 3% |
| 12 | 100% stacked bars (Ch 5-2) | Dead listings? Only 28% of Singapore's listings reviewed in the last year vs 83% in Tokyo |
| 13 | Horizon graph (Ch 9) | Who did COVID hit hardest? Amsterdam and Rome fell to 1% of 2019; Singapore held 20% |
| 14 | Nightingale rose charts, small multiples (Ch 9, 10) | When is each city busiest? North peaks Jun–Aug, Cape Town Dec–Feb, Singapore flat |
| 15 | Violin plots (Ch 5-4) | Can you trust the stars? Every median 4.67–4.90 |
| 20 | Dashboard (Ch 14, Few) | Three takeaways, each a key number and a mini chart |

**Perception choices:** area (not radius) for circle size; position on a common scale for every exact value; one colour-blind-checked categorical palette (blue, orange, aqua), validated in light and dark mode; one highlight per scene, with other series in grey; direct labels instead of legends where possible; no 3D for values.

## 4. Novelty
1. **Regulation as the lens.** Cities are compared by how their laws shape the market, not the usual "price by neighbourhood".
2. **The data finds the law types.** K-means, never told about any law, groups 16 cities into the three types the laws predict.
3. **Laws visible as distribution shapes.** New York's histogram collapses into a "30-night wall" (78% of listings at exactly 30 nights); Singapore's 30–89 night band empties.
4. **Listings tracked for 7 years.** Four snapshots are stitched by listing ID to show which 2019 listings survived and how they changed.
5. **A counter-intuitive climax.** The law did not bring back ordinary hosts: the market became more concentrated.
6. **Honest by design.** The survivors' glow is kept faint so 15% does not look bigger; the incomplete file is flagged; the loose cluster fit is stated.
7. **Aligned at the law.** Five cities' histograms shifted so 0 = each legal minimum: the spikes line up at the line.
8. **Two kinds of evidence.** Listing descriptions agree with the numbers: 30+ night listings read like furnished monthly rentals.

## 5. Techniques and tools
- **Animation:** staged transitions (Heer & Robertson): bubbles move, then get labels, then colour; histograms morph with a ghost outline of the previous snapshot; Lorenz curves bend from one snapshot to the next.
- **Interactivity (Yi et al.):** select (click a city to jump to its scene), explore (zoom/pan the density map), encode (switch colour between rules and size), filter (time slider), connect (one slider drives three linked views), elaborate (tooltips on every chart).
- **Sequencing:** overview → zoom → details on demand (Shneiderman), with a bridge question at the end of each scene leading into the next.
- **Analysis methods:** k-means clustering, Gini/Lorenz concentration, cohort survival through record linkage.
- **Tools:** Python (pandas, scikit-learn) for cleaning and analysis; D3.js v7 with d3-hexbin and TopoJSON for an interactive web app; HTML Canvas for maps with up to 49k points; [recording/editing tool] for the video.

## 6. Technical challenges
- **Data over time:** Inside Airbnb only offers the latest snapshot for free, so we combined it with archived copies, matched listings by ID, and checked each file for completeness (which is how the Jan 2024 problem was found).
- **Overlapping marks:** European cities overlap on the world map, so circles are pushed apart with leader lines back to their true positions, and a label-placement routine avoids collisions; the largest and smallest markets are labelled with their size.
- **Too many points:** 49k listings per snapshot are drawn on a canvas instead of SVG and crossfaded between snapshots; the density map bins them into hexagons.
- **720p legibility:** every scene fits one screen and the charts resize to the space left, so captions stay readable in the video.

## 7. Contributions
- **Ong Yao Sheng:** data pipeline and analysis (clustering, Gini, survival); design and build of charts 1–10 and the story app; narration of charts 1–10.
- **Shania Ooi:** *[charts 11–20, analysis behind them, narration, video editing]*

## 8. References
1. Inside Airbnb, *Get the Data*, Sept 2026, insideairbnb.com/get-the-data (CC BY 4.0).
2. Kaggle: dgomonov/new-york-city-airbnb-open-data (NYC 2019); godofoutcasts/new-york-city-airbnb-2023-public-data (NYC 2023); vrindakallu/new-york-dataset (NYC 2024); jojoker/singapore-airbnb (Singapore 2019).
3. New York City Local Law 18 of 2022 (short-term rental registration); Singapore URA minimum rental period for private homes.
4. Goh W.B. and Wang Y., *SC4024 course notes*, Ch 2–15, NTU.
5. E. Tufte, *The Visual Display of Quantitative Information*, 1983.
6. J. Heer and G. Robertson, "Animated Transitions in Statistical Data Graphics", *IEEE TVCG*, 2007.
7. J. S. Yi et al., "Toward a Deeper Understanding of the Role of Interaction in Information Visualization", *IEEE TVCG*, 2007.
8. B. Shneiderman, "The Eyes Have It", *IEEE Symposium on Visual Languages*, 1996.
9. D. Dorling, *Area Cartograms: Their Use and Creation*, 1996.
10. M. Bostock, V. Ogievetsky and J. Heer, "D3: Data-Driven Documents", *IEEE TVCG*, 2011.
11. F. Pedregosa et al., "Scikit-learn: Machine Learning in Python", *JMLR*, 2011.
12. Background photos, Wikimedia Commons (CC BY-SA 4.0): Basile Morin (Amsterdam), Jakub Hałun (Manhattan), Dietmar Rabich (Marina Bay).
