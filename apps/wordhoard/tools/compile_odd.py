#!/usr/bin/env python3
"""Compile data/tei/wordhoard.odd.xml -> dist/odd-schema.json, dist/odd-pm.json, dist/encoding-guide.html.

Follows the define -> generate -> render static-build pattern (Code4Lib Journal, Issue 62, 2026).
Zero dependencies beyond Python 3 stdlib.
"""
import html
import json
import xml.etree.ElementTree as ET
from pathlib import Path

NS = {"tei": "http://www.tei-c.org/ns/1.0"}


def text(el):
    return " ".join("".join(el.itertext()).split()) if el is not None else ""


def compile_odd(root: Path | None = None) -> dict:
    root = root or Path(__file__).resolve().parent.parent
    odd_path = root / "data" / "tei" / "wordhoard.odd.xml"
    dist = root / "dist"
    dist.mkdir(exist_ok=True)

    tree = ET.parse(odd_path)
    groot = tree.getroot()
    schema_spec = groot.find(".//tei:schemaSpec", NS)
    if schema_spec is None:
        raise RuntimeError(f"No <schemaSpec> found in {odd_path}")

    title = text(groot.find(".//tei:titleStmt/tei:title", NS)) or "Wordhoard TEI ODD"
    schema_desc = text(schema_spec.find("./tei:desc", NS))

    elements = {}
    pm_rules = {}
    doc_rows = []

    for spec in schema_spec.findall("./tei:elementSpec", NS):
        ident = spec.get("ident")
        if not ident:
            continue
        desc = text(spec.find("./tei:desc", NS))

        attrs = {}
        for att in spec.findall("./tei:attList/tei:attDef", NS):
            a_name = att.get("ident")
            if not a_name:
                continue
            vals = [
                v.get("ident")
                for v in att.findall("./tei:valList/tei:valItem", NS)
                if v.get("ident")
            ]
            attrs[a_name] = {
                "usage": att.get("usage", "opt"),
                "values": vals,
            }

        models = []
        for m in spec.findall("./tei:model", NS):
            models.append({
                "predicate": m.get("predicate", ""),
                "behaviour": m.get("behaviour", "inline"),
                "rendition": text(m.find("./tei:outputRendition", NS)),
            })

        elements[ident] = {"desc": desc, "attributes": attrs}
        pm_rules[ident] = models
        doc_rows.append((ident, desc, attrs, models))

    schema_out = {
        "ident": schema_spec.get("ident", "wordhoard"),
        "source": str(odd_path.relative_to(root)),
        "description": schema_desc,
        "elements": elements,
    }
    (dist / "odd-schema.json").write_text(
        json.dumps(schema_out, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    (dist / "odd-pm.json").write_text(
        json.dumps(pm_rules, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    # Render human-readable Encoding Guide straight from the ODD
    rows_html = []
    for ident, desc, attrs, models in doc_rows:
        if attrs:
            att_bits = []
            for an, info in attrs.items():
                req = " (required)" if info["usage"] == "req" else ""
                vlist = f": <code>{' | '.join(html.escape(v) for v in info['values'])}</code>" if info["values"] else ""
                att_bits.append(f"<code>@{html.escape(an)}</code>{req}{vlist}")
            att_html = "<br>".join(att_bits)
        else:
            att_html = '<span style="color:var(--fg-faint)">—</span>'

        pm_bits = []
        for m in models:
            pred = f" when <code>{html.escape(m['predicate'])}</code>" if m["predicate"] else ""
            rend = f" → <code>{html.escape(m['rendition'])}</code>" if m["rendition"] else ""
            pm_bits.append(f"<strong>{html.escape(m['behaviour'])}</strong>{pred}{rend}")
        pm_html = "<br>".join(pm_bits) or "—"

        rows_html.append(
            f"<tr>"
            f"<td><code>&lt;{html.escape(ident)}&gt;</code></td>"
            f"<td>{html.escape(desc)}</td>"
            f"<td>{att_html}</td>"
            f"<td>{pm_html}</td>"
            f"</tr>"
        )

    guide_html = f"""<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Encoding Guide · Wordhoard TEI P5 ODD</title>
  <link rel="stylesheet" href="styles.css">
  <style>
    .odd-table {{ width: 100%; border-collapse: collapse; margin: 1.5rem 0; font-size: 0.9rem; }}
    .odd-table th, .odd-table td {{ border-bottom: 1px solid var(--border); padding: 0.65rem 0.6rem; text-align: left; vertical-align: top; }}
    .odd-table th {{ font-family: var(--sans); font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--fg-muted); background: var(--bg-raised); }}
    .odd-table code {{ font-family: var(--mono); font-size: 0.82em; }}
  </style>
</head>
<body>
  <div class="page">
    <header class="masthead">
      <div class="masthead-row">
        <div>
          <p class="site-crumb">
            <a class="site-home" href="https://yearl.uk">yearl.uk</a>
            <span class="site-crumb-sep">/</span>
            <a class="site-sub-name" href="index.html">Wordhoard</a>
            <span class="site-crumb-sep">/</span>
            <span class="site-sub-name">TEI ODD Encoding Guide</span>
          </p>
          <h1 class="site-word">
            <span class="word">Encoding Guide</span>
            <span class="gloss">Auto-compiled from <code>data/tei/wordhoard.odd.xml</code> ({len(elements)} elements · define → generate → render)</span>
          </h1>
        </div>
        <div class="masthead-tools">
          <a href="odd-schema.json" target="_blank" rel="noopener">odd-schema.json</a>
          <a href="odd-pm.json" target="_blank" rel="noopener">odd-pm.json</a>
        </div>
      </div>
    </header>

    <main>
      <p style="max-width:46rem">{html.escape(schema_desc)}</p>
      <p class="entry-meta">
        Pattern: <strong>define → generate → render</strong> (<em>The Code4Lib Journal</em>, Issue 62, 2026).
        Every rule below is compiled mechanically from <code>wordhoard.odd.xml</code> into
        <code>validate_tei.py</code>’s schema checks, <code>odd-pm.json</code>’s Processing Model rules, and this guide. The reader uses these rules for card elements marked in the template. Nested inline text is flattened during extraction.
      </p>

      <table class="odd-table">
        <thead>
          <tr>
            <th>Element</th>
            <th>Editorial Rule</th>
            <th>Attributes &amp; Values</th>
            <th>Processing Model (PM)</th>
          </tr>
        </thead>
        <tbody>
          {"".join(rows_html)}
        </tbody>
      </table>
    </main>

    <footer class="colophon">
      <span>Generated by <code>tools/compile_odd.py</code> from <code>data/tei/wordhoard.odd.xml</code>.</span>
      <span><a href="index.html">← Return to Wordhoard</a></span>
    </footer>
  </div>
</body>
</html>
"""
    (dist / "encoding-guide.html").write_text(guide_html, encoding="utf-8")
    return schema_out


if __name__ == "__main__":
    out = compile_odd()
    print(
        f"compiled ODD ({out['ident']}): {len(out['elements'])} elements -> "
        f"dist/odd-schema.json, dist/odd-pm.json, dist/encoding-guide.html"
    )
