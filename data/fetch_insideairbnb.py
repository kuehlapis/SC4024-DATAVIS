import csv
import gzip
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path

GET_THE_DATA = "https://insideairbnb.com/get-the-data/"
OUT = Path("data/raw/insideairbnb")

# city slug (as in Inside Airbnb URLs) -> currency its prices are in
CITIES = {
    "new-york-city": "USD", "london": "GBP", "paris": "EUR", "tokyo": "JPY",
    "singapore": "SGD", "bangkok": "THB", "sydney": "AUD", "cape-town": "ZAR",
    "rio-de-janeiro": "BRL", "mexico-city": "MXN", "barcelona": "EUR",
    "amsterdam": "EUR", "hong-kong": "HKD", "lisbon": "EUR", "rome": "EUR",
    "istanbul": "TRY",
}
FILES = ["data/listings.csv.gz", "visualisations/reviews.csv", "visualisations/neighbourhoods.geojson"]


def get(url: str) -> bytes:
    # some city paths contain accents (e.g. kantō), which urllib won't send raw
    # Frankfurter returns 403 to urllib's default User-Agent
    req = urllib.request.Request(urllib.parse.quote(url, safe=":/?&=,"), headers={"User-Agent": "sc4024-datavis"})
    with urllib.request.urlopen(req) as r:
        return r.read()


def latest_snapshots() -> dict[str, str]:
    """city slug -> base URL of the snapshot listed on the get-the-data page."""
    page = get(GET_THE_DATA).decode()
    bases = set(re.findall(r'(https://data\.insideairbnb\.com/[^"]+?/\d{4}-\d{2}-\d{2})/data/listings\.csv\.gz', page))
    found = {b.split("/")[-2]: b for b in bases}
    missing = CITIES.keys() - found.keys()
    assert not missing, f"not on the download page: {missing}"
    return {c: found[c] for c in CITIES}


def download(base: str, city: str) -> Path:
    folder = OUT / city / base.rsplit("/", 1)[1]
    for f in FILES:
        dest = folder / Path(f).name
        if dest.exists():
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(get(f"{base}/{f}"))
        print(f"  {dest} ({dest.stat().st_size / 1e6:.1f} MB)")
    return folder


def save_fx(snapshots: dict[str, str]) -> None:
    """USD exchange rate on each city's snapshot date (ECB rates via Frankfurter)."""
    rows = []
    for city, base in snapshots.items():
        date, cur = base.rsplit("/", 1)[1], CITIES[city]
        rate = 1.0 if cur == "USD" else json.loads(get(f"https://api.frankfurter.dev/v1/{date}?base=USD&symbols={cur}"))["rates"][cur]
        rows.append({"city": city, "snapshot": date, "currency": cur, "per_usd": rate})
    with open(OUT / "fx_usd.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=rows[0].keys())
        w.writeheader()
        w.writerows(rows)
    print(f"Saved {OUT / 'fx_usd.csv'}")


if __name__ == "__main__":
    snapshots = latest_snapshots()
    headers = {}
    for city, base in snapshots.items():
        print(city)
        folder = download(base, city)
        with gzip.open(folder / "listings.csv.gz", "rt", encoding="utf-8") as f:
            headers[city] = f.readline()
    save_fx(snapshots)
    # stacking cities relies on every listings file having the same columns
    differ = [c for c, h in headers.items() if h != headers["new-york-city"]]
    assert not differ, f"listings columns differ from NYC in: {differ}"
    print(f"All {len(headers)} cities share the same listings columns.")
