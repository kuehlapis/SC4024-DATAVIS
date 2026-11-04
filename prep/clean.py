"""Turn the raw downloads into the small JSON files the app reads (charts 1-20)."""
import re
import json
import shutil
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler

RAW = Path("data/raw")
OUT = Path("app/data")

NAMES = {
    "new-york-city": "New York", "london": "London", "paris": "Paris", "tokyo": "Tokyo",
    "singapore": "Singapore", "bangkok": "Bangkok", "sydney": "Sydney", "cape-town": "Cape Town",
    "rio-de-janeiro": "Rio", "mexico-city": "Mexico City", "barcelona": "Barcelona",
    "amsterdam": "Amsterdam", "hong-kong": "Hong Kong", "lisbon": "Lisbon", "rome": "Rome",
    "istanbul": "Istanbul",
}
FEATURES = ["licence", "min30", "host10", "active"]


def inside_airbnb(city: str) -> pd.DataFrame:
    (folder,) = (RAW / "insideairbnb" / city).iterdir()  # one snapshot per city
    d = pd.read_csv(folder / "listings.csv.gz", low_memory=False)
    return d.rename(columns={"neighbourhood_group_cleansed": "neighbourhood_group"})


def kaggle(name: str) -> pd.DataFrame:
    return pd.read_csv(RAW / "kaggle" / f"{name}.csv", low_memory=False)


def write(name: str, obj) -> None:
    (OUT / name).write_text(json.dumps(obj, separators=(",", ":")))
    print(f"  {OUT / name} ({(OUT / name).stat().st_size / 1e3:.0f} kB)")


def pct(mask) -> float:
    return round(float(np.mean(mask)) * 100, 1)


def cities() -> dict[str, pd.DataFrame]:
    """Charts 1 and 2: one row of scores per city, grouped by k-means."""
    data = {c: inside_airbnb(c) for c in NAMES}
    rows = [{
        "city": NAMES[c], "slug": c, "n": len(d),
        "lat": round(d.latitude.median(), 3), "lon": round(d.longitude.median(), 3),
        "licence": pct(d.license.notna()),
        "min30": pct(d.minimum_nights >= 30),
        "host10": pct(d.calculated_host_listings_count >= 10),
        "active": pct(d.number_of_reviews_ltm > 0),
    } for c, d in data.items()]
    t = pd.DataFrame(rows)
    x = StandardScaler().fit_transform(t[FEATURES])
    t["k"] = KMeans(3, n_init=10, random_state=0).fit_predict(x)
    sil = round(float(silhouette_score(x, t.k)), 3)
    # name clusters by what sets them apart, not by k-means' arbitrary ids
    means = t.groupby("k")[FEATURES].mean()
    stay = means.min30.idxmax()
    licence = means.drop(stay).licence.idxmax()
    t["group"] = t.k.map(lambda k: "minimum-stay" if k == stay else "licence" if k == licence else "open")
    for g, names in t.groupby("group").city:
        print(f"  {g}: {', '.join(names)}")
    print(f"  silhouette {sil}")
    write("cities.json", {"silhouette": sil, "cities": t.drop(columns="k").to_dict("records")})
    return data


def lorenz(snaps: dict[str, pd.DataFrame]) -> None:
    """Chart 3: how listings are spread across hosts, per NYC snapshot."""
    out = []
    for date, d in snaps.items():
        per_host = np.sort(d.groupby("host_id").size().to_numpy())
        y = np.insert(np.cumsum(per_host) / per_host.sum(), 0, 0)
        x = np.linspace(0, 1, len(y))
        gini = 1 - 2 * np.trapezoid(y, x)
        grid = np.linspace(0, 1, 201)
        top1 = per_host[::-1][: max(1, len(per_host) // 100)].sum() / per_host.sum()
        out.append({
            "date": date, "gini": round(gini, 3), "top1": round(top1 * 100, 1),
            "single": round(per_host[per_host == 1].sum() / per_host.sum() * 100, 1), "hosts": len(per_host), "listings": int(per_host.sum()),
            "curve": np.round(np.interp(grid, x, y), 4).tolist(),
        })
        print(f"  {date}: Gini {gini:.2f}, top 1% of hosts {top1:.0%}, single-listing hosts hold {per_host[per_host == 1].sum() / per_host.sum():.0%} of listings")
    write("nyc_lorenz.json", out)


def histogram(d: pd.DataFrame, top: int) -> list[float]:
    """% of listings at each minimum stay 1..top; the last bin is top+ nights."""
    m = d.minimum_nights.dropna().clip(1, top).astype(int)
    return (m.value_counts(normalize=True).reindex(range(1, top + 1), fill_value=0) * 100).round(2).tolist()


def nyc(snaps: dict[str, pd.DataFrame]) -> None:
    """Charts 4-9: points, histograms, borough shares and 2019 survival."""
    s19, s26 = snaps["2019-07"], snaps["2026-09"]
    alive_2023 = s19.id.isin(snaps["2023-03"].id)
    alive_2026 = s19.id.isin(s26.id)
    points = {
        date: d[["longitude", "latitude"]].round(4).assign(m=(d.minimum_nights >= 30).astype(int)).to_numpy().tolist()
        for date, d in snaps.items()
    }
    points["2019-07"] = [p + [int(a)] for p, a in zip(points["2019-07"], alive_2026)]
    write("nyc_points.json", points)

    boroughs = {
        date: {b: {"n": len(g), "min30": pct(g.minimum_nights >= 30)} for b, g in d.groupby("neighbourhood_group")}
        for date, d in snaps.items()
    }
    write("nyc_snapshots.json", [
        {"date": date, "n": len(d), "min30": pct(d.minimum_nights >= 30), "hist": histogram(d, 45), "boroughs": boroughs[date]}
        for date, d in snaps.items()
    ])

    survivors = s19[alive_2026].merge(s26[["id", "minimum_nights"]], on="id", suffixes=("", "_26"))
    # share of the 2019 cohort still listed AND requiring 30+ nights in that snapshot (its own minimum nights then)
    min30_then = lambda date: pct(s19.id.isin(snaps[date].id[snaps[date].minimum_nights >= 30]))
    survival = {
        "cohort": len(s19),
        # Jan 2024 is left out: it shows fewer 2019 listings than Sept 2026, so the file is incomplete
        "points": [
            {"date": "2019-07", "alive": 100.0, "min30": pct(s19.minimum_nights >= 30)},
            {"date": "2023-03", "alive": pct(alive_2023), "min30": min30_then("2023-03")},
            {"date": "2026-09", "alive": pct(alive_2026), "min30": min30_then("2026-09")},
        ],
        "survivors": len(survivors),
        "survivors_min30_2019": pct(survivors.minimum_nights >= 30),
        "survivors_min30_2026": pct(survivors.minimum_nights_26 >= 30),
    }
    print(f"  survival {survival['points']}, survivors at 30+ nights {survival['survivors_min30_2019']}% -> {survival['survivors_min30_2026']}%")
    write("nyc_survival.json", survival)
    for date, d in snaps.items():
        print(f"  {date}: {len(d)} listings, {pct(d.minimum_nights >= 30)}% at 30+ nights")


def singapore(sg26: pd.DataFrame) -> None:
    """Chart 10: minimum-stay histograms before and after."""
    out = []
    for date, d in {"2019-08": kaggle("singapore_2019-08"), "2026-09": sg26}.items():
        m = d.minimum_nights.dropna()
        gap = pct((m >= 30) & (m < 90))
        out.append({"date": date, "n": len(d), "gap": gap, "hist": histogram(d, 120)})
        print(f"  {date}: {len(d)} listings, {gap}% at 30-89 nights")
    write("sg_snapshots.json", out)


# Chart 16 columns: each legal threshold gets its own band
BANDS = [(1, 1, "1"), (2, 6, "2–6"), (7, 27, "7–27"), (28, 29, "28–29"), (30, 30, "30"), (31, 32, "31–32"),
         (33, 89, "33–89"), (90, 99, "90–99"), (100, 364, "100–364"), (365, 10**6, "365+")]
# Chart 17: the first stay length each minimum-stay law allows (nights). NYC Local Law 18: 30; Singapore: 3 months;
# Istanbul (Turkey's 2024 short-term rental law): 100 days; Hong Kong (hotel and guesthouse licensing): 28 days;
# Barcelona (Catalan tourist-use limit of 31 days): 32. shortcut: from public summaries of each law, check before narrating.
# Chart 17: the first stay length each minimum-stay law allows (nights), checked Nov 2026:
# - NYC Local Law 18: stays under 30 nights need registration -> 30.
# - Singapore (URA): "a minimum stay duration of three consecutive months" -> 92, the shortest stay that covers
#   three months from any start date (ura.gov.sg/guidelines/property-and-business-owners/property/renting-property/).
# - Istanbul (Turkey's Law No. 7464, in force 1 Jan 2024): rentals of up to 100 days need a tourism permit -> 100.
# - Hong Kong (Cap. 349): premises letting rooms "for a period less than 28 consecutive days" need a licence -> 28
#   (hadla.gov.hk/en/licensing_matters/hotels/overview.php).
# - Barcelona (Catalan Decree 159/2012): tourist use is a stay "igual o inferior a 31 dies" (31 days or less) -> 32.
LAWS = {"new-york-city": 30, "singapore": 92, "istanbul": 100, "hong-kong": 28, "barcelona": 32}


def kind(property_type: str) -> str:
    p = str(property_type).lower()
    if "serviced apartment" in p:
        return "Serviced apartment"
    if re.search(r"hotel|hostel|aparthotel|resort|guesthouse|bed and breakfast", p):
        return "Hotel, hostel or guesthouse"
    return "Home (flat, condo or house)"


def stay(m: float) -> str:
    return "Under a week" if m < 7 else "1 week – 3 months" if m < 90 else "3 months +"


def treemap(sg26: pd.DataFrame) -> None:
    """Chart 11: Singapore's 2026 listings by stay band, then kind of place, then property type."""
    d = sg26.dropna(subset=["minimum_nights"]).assign(stay=lambda x: x.minimum_nights.map(stay), kind=lambda x: x.property_type.map(kind))
    tree = {"name": "Singapore", "children": [
        {"name": s, "children": [
            {"name": k, "children": [{"name": p, "value": int(n)} for p, n in g2.property_type.value_counts().items()]}
            for k, g2 in g.groupby("kind")]}
        for s, g in d.groupby("stay")]}
    for s, g in d.groupby("stay"):
        print(f"  {s}: {len(g)} listings, " + ", ".join(f"{k} {v:.0%}" for k, v in g.kind.value_counts(normalize=True).items()))
    write("sg_treemap.json", tree)


def activity(data: dict[str, pd.DataFrame]) -> None:
    """Chart 12: share of each city's listings that are active, dormant or never reviewed."""
    out = [{"city": NAMES[c], "active": pct(d.number_of_reviews_ltm > 0),
            "dormant": pct((d.number_of_reviews > 0) & (d.number_of_reviews_ltm == 0)), "never": pct(d.number_of_reviews == 0)}
           for c, d in data.items()]
    for r in sorted(out, key=lambda r: r["active"])[:3]:
        print(f"  {r['city']}: {r['active']}% active, {r['dormant']}% dormant, {r['never']}% never reviewed")
    write("activity.json", sorted(out, key=lambda r: r["active"]))


def reviews() -> None:
    """Charts 13-14: monthly review counts per city (a proxy for stays), indexed to 2019, and their seasonal shape."""
    monthly, seasons = {}, {}
    months = pd.period_range("2019-01", "2026-08", freq="M")
    for c in NAMES:
        (f,) = (RAW / "insideairbnb" / c).glob("*/reviews.csv")
        n = pd.to_datetime(pd.read_csv(f, usecols=["date"]).date).dt.to_period("M").value_counts()
        base = n.reindex(pd.period_range("2019-01", "2019-12", freq="M"), fill_value=0).mean()
        monthly[NAMES[c]] = (n.reindex(months, fill_value=0) / base * 100).round(1).tolist()
        full = n[(n.index >= pd.Period("2023-01", "M")) & (n.index <= pd.Period("2025-12", "M"))]  # three full post-COVID years
        by_month = full.groupby(full.index.month).sum()
        seasons[NAMES[c]] = (by_month / by_month.mean()).round(3).reindex(range(1, 13), fill_value=0).tolist()
        print(f"  {NAMES[c]}: 2020 low {min(monthly[NAMES[c]][12:24]):.0f}% of 2019, busiest month {by_month.idxmax()}")
    write("reviews.json", {"months": [str(m) for m in months], "index": monthly, "seasons": seasons})


def ratings(data: dict[str, pd.DataFrame]) -> None:
    """Chart 15: distribution of guest ratings per city (listings with 3+ reviews)."""
    edges = np.round(np.arange(3.0, 5.0001, 0.05), 2)
    out = []
    for c, d in data.items():
        r = d.loc[d.number_of_reviews >= 3, "review_scores_rating"].dropna()
        h, _ = np.histogram(r.clip(3, 5), bins=np.append(edges, 5.05) - 0.025)
        h = np.convolve(h, [1, 2, 3, 2, 1], "same")  # light smoothing for the violin outline
        out.append({"city": NAMES[c], "n": len(r), "median": round(float(r.median()), 2), "below4": pct(r < 4),
                    "density": np.round(h / h.max(), 3).tolist()})
    out.sort(key=lambda x: x["median"])
    print(f"  medians {out[0]['median']} ({out[0]['city']}) to {out[-1]['median']} ({out[-1]['city']})")
    write("ratings.json", {"edges": edges.tolist(), "cities": out})


def rulebook(data: dict[str, pd.DataFrame], groups: dict[str, str]) -> None:
    """Chart 16: % of each city's listings in each minimum-stay band; chart 17: histograms aligned at the legal minimum."""
    rows = []
    for c, d in data.items():
        m = d.minimum_nights.dropna()
        rows.append({"city": NAMES[c], "group": groups[c], "bands": [pct((m >= a) & (m <= b)) for a, b, _ in BANDS]})
    aligned = []
    for c, law in LAWS.items():
        m = data[c].minimum_nights.dropna()
        offsets = list(range(-12, 13))
        aligned.append({"city": NAMES[c], "law": law, "offsets": offsets, "share": [pct(m == law + k) for k in offsets],
                        "at_law": pct((m >= law) & (m <= law + 2)), "below": pct((m >= law - 12) & (m < law))})
        print(f"  {NAMES[c]}: {aligned[-1]['at_law']}% at {law}-{law + 2} nights, {aligned[-1]['below']}% in the 12 nights below")
    write("rulebook.json", {"bands": [b for *_, b in BANDS], "cities": rows, "aligned": aligned})


STOP = set("the and for with you your are this our from has have all its can will not but very also just one two into was were more".split())


def vocab(d: pd.DataFrame) -> None:
    """Chart 19: words over-represented in NYC descriptions of 30+ night listings vs shorter stays (share of listings using each word)."""
    words = d.description.fillna("").str.lower().str.replace(r"<[^>]+>", " ", regex=True).str.findall(r"[a-z]{3,}").map(set)
    long = d.minimum_nights >= 30

    def share(mask):
        return pd.Series([w for ws in words[mask] for w in ws]).value_counts() / mask.sum() * 100

    t = pd.DataFrame({"long": share(long), "short": share(~long)}).fillna(0)
    t = t[~t.index.isin(STOP) & ((t.long >= 2) | (t.short >= 2))]
    t["diff"] = t.long - t.short
    t["ratio"] = (t.long + 0.5) / (t.short + 0.5)
    print("  30+ nights:", ", ".join(f"{w} {r.long:.1f}/{r.short:.1f}" for w, r in t[t.ratio > 3].sort_values("diff", ascending=False).head(15).iterrows()))
    print("  short:", ", ".join(f"{w} {r.long:.1f}/{r.short:.1f}" for w, r in t[t.ratio < 1 / 3].sort_values("diff").head(15).iterrows()))
    write("vocab.json", {"n_long": int(long.sum()), "n_short": int((~long).sum()),
                         "words": t.round(1).drop(columns=["diff", "ratio"]).reset_index(names="word").to_dict("records")})


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    print("cities")
    data = cities()
    nyc_snaps = {
        "2019-07": kaggle("nyc_2019-07"), "2023-03": kaggle("nyc_2023-03"),
        "2024-01": kaggle("nyc_2024-01"), "2026-09": data["new-york-city"],
    }
    print("NYC concentration")
    lorenz(nyc_snaps)
    print("NYC")
    nyc(nyc_snaps)
    print("Singapore")
    singapore(data["singapore"])
    (nyc_geo,) = (RAW / "insideairbnb" / "new-york-city").glob("*/neighbourhoods.geojson")
    shutil.copy(nyc_geo, OUT / "nyc_neighbourhoods.geojson")
    print("Singapore treemap")
    treemap(data["singapore"])
    print("Activity")
    activity(data)
    print("Ratings")
    ratings(data)
    groups = {r["slug"]: r["group"] for r in json.loads((OUT / "cities.json").read_text())["cities"]}
    print("Rulebook")
    rulebook(data, groups)
    print("Vocabulary")
    vocab(data["new-york-city"])
    print("Reviews")
    reviews()
