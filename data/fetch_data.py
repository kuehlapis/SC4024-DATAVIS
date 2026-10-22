import shutil
from pathlib import Path

import kagglehub


class KaggleDataset:
    def __init__(self, handle: str, out_path: str = "data/data.csv"):
        self.handle = handle
        self.out_path = Path(out_path)

    def fetch(self) -> Path:
        # kagglehub returns the cache folder, not the file
        folder = Path(kagglehub.dataset_download(self.handle))
        csvs = list(folder.glob("*.csv"))
        assert len(csvs) == 1, f"expected one CSV in {folder}, found {csvs}"
        return csvs[0]

    def save(self, path: Path) -> Path:
        self.out_path.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(self.fetch(), self.out_path)
        return self.out_path


if __name__ == "__main__":
    out = KaggleDataset("arianazmoudeh/airbnbopendata").save(path=Path("data/NYC.csv"))
    print(f"Saved {out}")
