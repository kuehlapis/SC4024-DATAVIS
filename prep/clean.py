"""Turn the raw downloads into the small JSON files the app reads (charts 1-10)."""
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
