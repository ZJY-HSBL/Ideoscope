#!/usr/bin/env python3
"""Generate small, local pixel images from reviewed source records.
The source catalog remains unchanged. A failed fetch yields an explicit missing
portrait, never an invented face. Only generated image data enters the six-file release.
"""
import base64
import concurrent.futures
import hashlib
import io
import json
from pathlib import Path
import urllib.parse
import urllib.request
from PIL import Image, ImageOps, ImageEnhance

ROOT = Path(__file__).resolve().parents[1]
records = json.loads((ROOT / "scripts" / "portrait-sources.json").read_text(encoding="utf-8"))
marker = "export const portraits = {}; // GENERATED PORTRAITS"
Image.MAX_IMAGE_PIXELS = 30_000_000

def generate(record):
    filename = record["file"].replace(" ", "_")
    digest = hashlib.md5(filename.encode("utf-8")).hexdigest()
    encoded = urllib.parse.quote(filename, safe="")
    source = "https://commons.wikimedia.org/wiki/File:" + encoded
    url = record.get("download", f"https://upload.wikimedia.org/wikipedia/commons/{digest[0]}/{digest[:2]}/{encoded}")
    request = urllib.request.Request(url, headers={"User-Agent": "IdeoscopePixelPortraits/1.0 (https://github.com/ZJY-HSBL/Ideoscope; historical image transformation)"})
    try:
        with urllib.request.urlopen(request, timeout=18) as response:
            raw = response.read(12_000_001)
        if not raw or len(raw) > 12_000_000:
            raise ValueError("unexpected source size")
        with Image.open(io.BytesIO(raw)) as original:
            image = ImageOps.exif_transpose(original).convert("RGB")
            if min(image.size) < 32:
                raise ValueError("source image too small")
            # True 32-by-32 pixels; do not redraw or synthesize a face.
            image = ImageOps.fit(image, (32, 32), method=Image.Resampling.LANCZOS, centering=tuple(record["center"]))
            image = ImageEnhance.Color(image).enhance(0.82)
            image = image.quantize(colors=48, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
            buffer = io.BytesIO()
            image.save(buffer, format="PNG", optimize=True)
        return record["id"], {"src": "data:image/png;base64," + base64.b64encode(buffer.getvalue()).decode("ascii"), "source": source, "credit": record["credit"], "rights": record["rights"], "sourceSha256": hashlib.sha256(raw).hexdigest(), "size": 32}
    except Exception as exc:
        print(f"::warning::Portrait {record['id']} unavailable: {type(exc).__name__}: {exc}", flush=True)
        return record["id"], None

with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    results = dict(pool.map(generate, records))
portraits = {key: value for key, value in results.items() if value}
path = ROOT / "data.js"
text = path.read_text(encoding="utf-8")
if text.count(marker) != 1:
    raise SystemExit("Portrait insertion marker is absent or duplicated")
path.write_text(text.replace(marker, "export const portraits = " + json.dumps(portraits, ensure_ascii=False, separators=(",", ":")) + "; // GENERATED PORTRAITS"), encoding="utf-8")
print(f"Embedded {len(portraits)} of {len(records)} curated pixel portraits: {', '.join(portraits)}", flush=True)
print("Missing portrait entries:", ", ".join(k for k, v in results.items() if v is None) or "none")
