> **Submission notes (delete this box before submitting).** From the assignment brief, §4–5:
> - **Template:** paste into "Summary report-Grp_No.docx" from NTULearn and save as **"Summary report-G56.docx"** (or PDF).
> - **Length:** at most **2 pages** including references, figures and tables, with fonts **no smaller than 11 pt**.
> - **Required contents:** objectives · dataset background · novelty · technical challenges and innovation · references (data and idea sources) · each member's contributions. The brief also asks that **tools** and **novel features** be highlighted here.
> - **Due:** Friday of Week 12, 12 noon, on NTULearn (one submission by the group lead). The video goes on YouTube, named G56.
> - This draft is about 900 words, which should fit 2 pages at 11 pt with narrow margins. If the template's own headings push it over, cut §4's list of chart types first.

# House Rules: How Cities Shape Airbnb
**SC4024 Data Visualisation · Group 56 · Ong Yao Sheng, Shania Ooi** · Video: [YouTube link]

## 1. Objectives
Cities regulate Airbnb through licences, minimum stays and registration. Our video asks: **do those rules actually change what Airbnb looks like, and who it serves?** It is one story in five acts, each scene ending with the question the next one answers:
1. **The rules:** 16 cities compared.
2. **New York:** before and after its 2023 law.
3. **Singapore:** its stricter 3-month rule.
4. **The rulebook:** whether every law leaves the same mark.
5. **Side effects:** dead listings, COVID, seasons and ratings.

A closing dashboard gives three takeaways. Cross-city findings are worded as patterns; only the two before-and-after cities are worded as effects of a law.

## 2. Dataset
- **Inside Airbnb** (Sept 2026, CC BY 4.0): listings, review dates and neighbourhood boundaries for 16 cities, about 520k listings.
- **Archived Inside Airbnb snapshots on Kaggle:** New York (Jul 2019, Mar 2023, Jan 2024) and Singapore (Aug 2019). These let us follow the same listing IDs for 7 years.
- **Data checks:**
  - We rejected the popular Kaggle "Airbnb Open Data" set because its fee column is exactly 20% of price on every row, which suggests synthetic data.
  - The Jan 2024 NYC file is incomplete (it has fewer 2019 survivors than 2026), so it is flagged and left out of the survival analysis.
  - Reviews only exist for listings still online, so they undercount earlier years.

## 3. Novelty
1. **Regulation as the lens.** Cities are compared by how their laws shape the market, not the usual "price by neighbourhood".
2. **The data finds the law types.** K-means, never told about any law, groups the 16 cities into the three types the laws predict (silhouette 0.32, stated as loose).
3. **Laws visible as distribution shapes.** New York collapses into a "30-night wall". Histograms shifted so 0 is each city's legal minimum line up exactly at the line (New York 79% at 30–32 nights, almost none just below).
4. **Listings tracked for 7 years.** Four snapshots linked by listing ID show that only 15% of 2019 listings survive, and 92% of the survivors switched to 30+ nights.
5. **A counter-intuitive climax.** The law did not bring back ordinary hosts: New York's Gini rose from 0.22 to 0.43.
6. **Two kinds of evidence, one conclusion.** Listing descriptions agree with the numbers: 30+ night listings say "furnished" (15% vs 3%), short stays say "hotel" (18% vs 3%).
7. **Honest by design.** The loss is shown more strongly than the survivors, incomplete data is flagged on screen, and every chart names its method beside its title.

## 4. Technical challenges and innovation
**Visualisations (20 charts, all from the course notes):**
- symbol map (Ch 11), bubble scatter (Ch 5-3), hexagon heatmap on a map (Ch 5-3, 11);
- linked point-distribution map, histogram and line chart (Ch 8.2), 100% stacked bars (Ch 5-2), slope chart (Ch 3), treemap (Ch 12);
- heatmap (Ch 5-3), small-multiple histograms and parallel coordinates (Ch 10), keyword bars (Ch 15);
- horizon graph and Nightingale roses (Ch 9), violins (Ch 5-4), dashboard (Ch 14).

Two charts go beyond the slides on purpose: Lorenz curves, for concentration, and hexagonal binning, which avoids choropleth area bias.

**Techniques:**
- staged animated transitions (Heer & Robertson);
- a "ghost" outline of the previous snapshot, so viewers compare rather than remember;
- one slider driving three linked views;
- brushing on parallel coordinates and drill-down in the treemap;
- tooltips everywhere.

Together these cover Yi et al.'s interaction types, sequenced as overview, then zoom, then details on demand (Shneiderman).

**Challenges:**
- **Stitching snapshots over time** and checking each file for completeness, which is how the Jan 2024 gap was found.
- **Drawing 49k points per snapshot** on a canvas and crossfading between snapshots.
- **Overlapping European cities,** pushed apart with leader lines back to their true positions.
- **720p legibility:** every chart is shaped to fill its screen at 1280×720, and all text was checked so that none is clipped.
- **Colour:** one colour-blind-checked palette in light and dark mode, where blue and orange always mean the same thing.

**Tools:**
- Python with pandas and scikit-learn, for cleaning, k-means, Gini, record linkage and text analysis;
- D3.js v7 with d3-hexbin and TopoJSON, for a single-page interactive story app;
- HTML Canvas;
- [screen recorder and video editor].

## 5. Contributions
- **Ong Yao Sheng:** data pipeline and analysis; charts 1–10 and the story app; narration of the title and charts 1–10.
- **Shania Ooi:** *[charts 11–20, narration of charts 11–20, video editing; edit to reflect what each member actually did]*

## 6. References
1. Inside Airbnb, *Get the Data*, Sept 2026, insideairbnb.com/get-the-data (CC BY 4.0).
2. Kaggle snapshots: dgomonov/new-york-city-airbnb-open-data; godofoutcasts/new-york-city-airbnb-2023-public-data; vrindakallu/new-york-dataset; jojoker/singapore-airbnb.
3. NYC Local Law 18 of 2022; Singapore URA minimum rental period for private homes.
4. Goh W.B. and Wang Y., *SC4024 course notes*, Ch 2–15, NTU; S.M. Kosslyn, *Graph Design for the Eye and Mind*, 2006.
5. E. Tufte, *The Visual Display of Quantitative Information*, 1983.
6. J. Heer and G. Robertson, "Animated Transitions in Statistical Data Graphics", *IEEE TVCG*, 2007.
7. J.S. Yi et al., "Toward a Deeper Understanding of the Role of Interaction in Information Visualization", *IEEE TVCG*, 2007.
8. B. Shneiderman, "The Eyes Have It", *IEEE Symp. Visual Languages*, 1996.
9. M. Bostock et al., "D3: Data-Driven Documents", *IEEE TVCG*, 2011; F. Pedregosa et al., "Scikit-learn", *JMLR*, 2011.
10. Background photos, Wikimedia Commons (CC BY-SA 4.0): Basile Morin, Jakub Hałun, Dietmar Rabich.
