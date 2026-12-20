#!/usr/bin/env python3
"""Build koine-site: kword catalog + 1,000 Mounce cards -> dist/."""
import json
import shutil
from pathlib import Path

root = Path(__file__).resolve().parent.parent
data = root / "data"
site = root / "site"
dist = root / "dist"
dist.mkdir(exist_ok=True)

wotd = json.loads((data / "kword-catalog.json").read_text(encoding="utf-8"))
mounce = json.loads((data / "mounce-cards.json").read_text(encoding="utf-8"))

(dist / "wotd.json").write_text(
    json.dumps(wotd, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
)
(dist / "mounce-cards.json").write_text(
    json.dumps(mounce, ensure_ascii=False) + "\n", encoding="utf-8"
)

for static_file in ("styles.css", "app.js"):
    shutil.copy2(site / static_file, dist / static_file)

assets_src = site / "assets"
if assets_src.exists():
    assets_dst = dist / "assets"
    if assets_dst.exists():
        shutil.rmtree(assets_dst)
    shutil.copytree(assets_src, assets_dst)

# Share yearl.uk's self-hosted fonts at build time (zero git duplication)
yearluk_fonts = root.parent / "yearluk" / "public" / "fonts"
if yearluk_fonts.is_dir():
    fonts_dst = dist / "fonts"
    fonts_dst.mkdir(exist_ok=True)
    for fname in (
        "eb-garamond-regular.ttf",
        "eb-garamond-bold.ttf",
        "eb-garamond-italic.ttf",
        "eb-garamond-bold-italic.ttf",
        "alegreya-sans-regular.ttf",
        "alegreya-sans-medium.ttf",
        "alegreya-sans-bold.ttf",
        "sbl-greek.ttf",
    ):
        src_f = yearluk_fonts / fname
        if src_f.is_file():
            shutil.copy2(src_f, fonts_dst / fname)

template = (site / "template.html").read_text(encoding="utf-8")
safe_wotd = json.dumps(wotd, ensure_ascii=False).replace("</", "<\\/")
safe_mounce = json.dumps(mounce, ensure_ascii=False).replace("</", "<\\/")

rendered = (
    template.replace("__WOTD_COUNT__", str(len(wotd)))
    .replace("__MOUNCE_COUNT__", str(len(mounce)))
    .replace("__WOTD_JSON__", safe_wotd)
    .replace("__MOUNCE_JSON__", safe_mounce)
)
(dist / "index.html").write_text(rendered, encoding="utf-8")
print(f"built koine-site: {len(wotd)} kword entries + {len(mounce)} Mounce cards -> dist/")
