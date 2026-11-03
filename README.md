# House Rules: How Cities Shape Airbnb

![Course](<https://img.shields.io/badge/NTU-SC4024%20Data%20Visualisation-1f3a93>)
![Python](https://img.shields.io/badge/Python-3.13-3776AB?logo=python&logoColor=white)
![uv](https://img.shields.io/badge/uv-managed-DE5FE9?logo=uv&logoColor=white)
![pandas](https://img.shields.io/badge/pandas-3.1-150458?logo=pandas&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-1.9-F7931E?logo=scikitlearn&logoColor=white)
![D3.js](https://img.shields.io/badge/D3.js-7.9-F9A03C?logo=d3&logoColor=white)
![Data](<https://img.shields.io/badge/data-Inside%20Airbnb%20(CC%20BY%204.0)-FF5A5F?logo=airbnb&logoColor=white>)

An interactive data story for SC4024 (Group 56). Cities regulate Airbnb with licences, minimum stays and registration. **Do those rules actually change what Airbnb looks like, and who it serves?**

## The story

| Act                         | Charts                                                                                     | Finding                                                                                                                                                          |
| --------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1 · The rules**    | World map of 16 cities · k-means clusters                                                 | Using listing data alone, k-means sorts the cities into three groups that match their laws: open, minimum-stay and licence                                       |
| **2 · New York**     | Density map · slider with 3 linked views · survival map and curve · Lorenz curves       | After Local Law 18, listings requiring 30+ nights went 9% → 81%; only 15% of 2019 listings survive; the market became *more* concentrated (Gini 0.22 → 0.43) |
| **3 · Singapore**    | Slope chart · treemap                                                                     | The 3-month rule empties the 30–89 night range (6.8% → 0.5%); short stays left are mostly hotels and serviced apartments                                       |
| **4 · The rulebook** | Aligned histograms · keyword bars                                                         | Each minimum-stay city piles up at exactly its legal minimum; monthly listings read like rentals                                                                 |
| **5 · Side effects** | 100% stacked ghost bars · derived scatter (rule strength vs ghost ratio) · horizon graph | Strict cities keep dead listings; COVID damage was unequal                                                                                                       |
| **Ending**            | Dashboard                                                                                  | Three takeaways with mini charts                                                                                                                                 |

Techniques: staged animated transitions, histograms that keep a faint outline of the previous snapshot, one slider driving three charts at once, listings tracked by ID across snapshots, Gini/Lorenz curves, a colour-blind-checked palette with dark mode.

## Run it

```bash
uv sync                                      # install Python dependencies
uv run prep/clean.py                         # raw data -> app/data/*.json (only after data changes)
uv run python -m http.server 8765 -d app     # then open http://localhost:8765
```

Use ↓ / ↑ to step between scenes. The app loads D3 from a CDN, so it needs internet.

## Data

Raw data is not committed (`data/raw/` is gitignored).

- **Inside Airbnb, Sept 2026, 16 cities:** `uv run data/fetch_insideairbnb.py` → `data/raw/insideairbnb/`
- **Older snapshots** (archived Inside Airbnb copies on Kaggle), saved to `data/raw/kaggle/`:
  | File                      | Kaggle dataset                                                    |
  | ------------------------- | ----------------------------------------------------------------- |
  | `nyc_2019-07.csv`       | `dgomonov/new-york-city-airbnb-open-data`                       |
  | `nyc_2023-03.csv`       | `godofoutcasts/new-york-city-airbnb-2023-public-data`           |
  | `nyc_2024-01.csv`       | `vrindakallu/new-york-dataset` (incomplete, flagged in the app) |
  | `singapore_2019-08.csv` | `jojoker/singapore-airbnb`                                      |

**Background photos** (`app/img/`, CC BY-SA 4.0, Wikimedia Commons; details in `app/img/CREDITS.json`): Amsterdam canal houses by Basile Morin, Manhattan skyline by Jakub Hałun, Marina Bay by Dietmar Rabich.

## Project layout

```
app/          the interactive story (HTML + D3, no build step)
  js/         one module per chart, plus common.js (helpers) and main.js (wiring)
  data/       chart-ready JSON written by prep/clean.py
prep/         clean.py: cleaning, k-means, Gini, survival analysis
data/         download scripts; raw/ holds the downloads
plan.md       project plan, mapped to the marking rubric
script.md     video narration script
report.md     summary report draft
```

## Team

- **Ong Yao Sheng:** data pipeline and analysis, charts 1–7 and the story app
- **Shania Ooi:** charts 8–14
