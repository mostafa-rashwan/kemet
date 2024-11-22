"""Saves small copies of the first images visitors see.

The featured object and the oldest objects open the page, so their images are
kept in the project. All other images load from the museum's server.

Usage: python scripts/save-images.py   (needs Pillow: pip install pillow)
"""

import json
import time
from io import BytesIO
from pathlib import Path
from urllib.request import Request, urlopen

from PIL import Image

FEATURED_ID = 544442
FIRST_OBJECTS = 16
MAX_SIZE = (600, 750)
QUALITY = 78

ROOT = Path(__file__).resolve().parent.parent
FOLDER = ROOT / "images" / "objects"


def middle_year(item):
    return (item["startYear"] + item["endYear"]) / 2


def save_image(item):
    request = Request(item["image"], headers={"User-Agent": "Mozilla/5.0"})
    with urlopen(request, timeout=30) as response:
        image = Image.open(BytesIO(response.read())).convert("RGB")
    image.thumbnail(MAX_SIZE)
    path = FOLDER / f"{item['id']}.webp"
    image.save(path, "WEBP", quality=QUALITY, method=6)
    print(f"{path.name}: {image.width}x{image.height}, {path.stat().st_size // 1024} KB")


objects = json.loads((ROOT / "data" / "objects.json").read_text(encoding="utf-8"))
# The page sorts by the middle of the date range too. See js/collection.js.
chosen = sorted(objects, key=middle_year)[:FIRST_OBJECTS]
if all(item["id"] != FEATURED_ID for item in chosen):
    chosen.append(next(item for item in objects if item["id"] == FEATURED_ID))

FOLDER.mkdir(parents=True, exist_ok=True)
for item in chosen:
    save_image(item)
    time.sleep(0.25)

ids = [item["id"] for item in chosen]
(ROOT / "data" / "local-images.json").write_text(
    json.dumps(ids, indent=2) + "\n", encoding="utf-8"
)
print(f"Saved {len(ids)} images.")
