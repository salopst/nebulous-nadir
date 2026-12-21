#!/usr/bin/env python3
"""Build the Wordhoard reading view: TEI entries -> dist/entries.json + dist/index.html + assets."""
import json
import shutil
import xml.etree.ElementTree as ET
from pathlib import Path

from compile_odd import compile_odd
from render_odd import compile_cards

NS = {"tei": "http://www.tei-c.org/ns/1.0"}
XML_ID = "{http://www.w3.org/XML/1998/namespace}id"
root = Path(__file__).resolve().parent.parent
dist = root / "dist"
site = root / "site"
dist.mkdir(exist_ok=True)

# Compile TEI ODD -> dist/odd-schema.json, dist/odd-pm.json, dist/encoding-guide.html
compile_odd(root)


def text(el):
    return " ".join("".join(el.itertext()).split()) if el is not None else ""


def examples_for(parent):
    examples = []
    for cit in parent.findall("./tei:cit[@type='example']", NS):
        quote = text(cit.find("./tei:quote", NS))
        if quote:
            examples.append({"quote": quote, "bibl": text(cit.find("./tei:bibl", NS))})
    return examples


entries = []
for f in sorted(
    p for p in (root / "data" / "tei").rglob("*.xml") if not p.name.endswith(".odd.xml")
):
    section = f.parent.name
    for entry in ET.parse(f).getroot().findall(".//tei:entry", NS):
        lemma_form = entry.find("./tei:form[@type='lemma']", NS)
        orth_el = (
            lemma_form.find("./tei:orth", NS)
            if lemma_form is not None
            else entry.find(".//tei:orth", NS)
        )
        variants = [
            text(v.find("./tei:orth", NS))
            for v in entry.findall("./tei:form[@type='variant']", NS)
            if text(v.find("./tei:orth", NS))
        ]

        pronunciations = []
        if lemma_form is not None:
            for p in lemma_form.findall("./tei:pron", NS):
                if text(p):
                    pronunciations.append({"text": text(p), "geo": ""})
        for pf in entry.findall("./tei:form[@type='pronunciation']", NS):
            p_text = text(pf.find("./tei:pron", NS))
            p_geo = text(pf.find("./tei:usg[@type='geo']", NS))
            if p_text:
                pronunciations.append({"text": p_text, "geo": p_geo, "separateForm": True})

        gram_parts = [
            text(entry.find(".//tei:pos", NS)),
            text(entry.find(".//tei:subc", NS)),
        ]
        pos = " · ".join(g for g in gram_parts if g)

        places = [
            text(u)
            for u in entry.findall("./tei:usg[@type='geo']", NS)
            if text(u)
        ]
        domains = [
            text(u)
            for u in entry.findall("./tei:usg[@type='domain']", NS)
            if text(u)
        ]
        time_tags = [
            text(u)
            for u in entry.findall("./tei:usg[@type='time']", NS)
            if text(u)
        ]

        senses = [
            {
                "definition": text(sense.find("./tei:def", NS)),
                "places": [text(u) for u in sense.findall("./tei:usg[@type='geo']", NS)],
                "examples": examples_for(sense),
            }
            for sense in entry.findall("./tei:sense", NS)
        ]

        refs = []
        for ref in entry.findall(".//tei:ref", NS):
            target = ref.get("target", "")
            if target.startswith("#"):
                rid = target[1:]
                if rid not in refs:
                    refs.append(rid)

        cert = entry.get("cert") or (orth_el.get("cert") if orth_el is not None else "")

        entries.append({
            "id": entry.get(XML_ID),
            "section": section,
            "source": str(f.relative_to(root)),
            "headword": text(orth_el),
            "variants": variants,
            "pronunciation": pronunciations[0]["text"] if pronunciations else "",
            "pronunciations": pronunciations,
            "pos": pos,
            "grammar": {"pos": gram_parts[0], "subc": gram_parts[1]},
            "definition": " ".join(s["definition"] for s in senses),
            "senses": senses,
            "places": places,
            "domains": domains,
            "time": time_tags,
            "examples": examples_for(entry),
            "etymology": text(entry.find(".//tei:etym", NS)),
            "notes": [text(n) for n in entry.findall(".//tei:note", NS) if text(n)],
            "cert": cert,
            "refs": refs,
        })

# Write entries.json (also powers Cloudflare Worker /api/search)
(dist / "entries.json").write_text(
    json.dumps(entries, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8",
)

# Read & emit Common Room Tales (browseable essays)
tales_path = root / "data" / "tales.json"
tales = json.loads(tales_path.read_text(encoding="utf-8")) if tales_path.is_file() else []
(dist / "tales.json").write_text(
    json.dumps(tales, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8",
)

# Copy static assets
shutil.copy2(site / "styles.css", dist / "styles.css")
models = json.loads((dist / "odd-pm.json").read_text(encoding="utf-8"))
app = compile_cards((site / "app.js").read_text(encoding="utf-8"), models)
(dist / "app.js").write_text(app, encoding="utf-8")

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
    ):
        src_f = yearluk_fonts / fname
        if src_f.is_file():
            shutil.copy2(src_f, fonts_dst / fname)

# Compile index.html from site/template.html
template = (site / "template.html").read_text(encoding="utf-8")
salop_count = sum(1 for e in entries if e["section"] == "salop")
oe_count = sum(1 for e in entries if e["section"] == "old-english")
uncertain_count = sum(1 for e in entries if e["cert"])

safe_json = json.dumps(entries, ensure_ascii=False).replace("</", "<\\/")
safe_tales = json.dumps(tales, ensure_ascii=False).replace("</", "<\\/")
rendered = (
    template.replace("__TOTAL__", str(len(entries)))
    .replace("__SALOP__", str(salop_count))
    .replace("__OE__", str(oe_count))
    .replace("__UNCERTAIN__", str(uncertain_count))
    .replace("__TALES_COUNT__", str(len(tales)))
    .replace("__ENTRIES_JSON__", safe_json)
    .replace("__TALES_JSON__", safe_tales)
)
(dist / "index.html").write_text(rendered, encoding="utf-8")

print(
    f"built {len(entries)} entries ({salop_count} salop, {oe_count} old-english, "
    f"{uncertain_count} flagged OCR) -> dist/"
)
