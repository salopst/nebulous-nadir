#!/usr/bin/env python3
"""Validate Wordhoard TEI P5 files: XML syntax, unique ids, headwords, certainty flags, and refs."""
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

NS = {"tei": "http://www.tei-c.org/ns/1.0"}
XML_ID = "{http://www.w3.org/XML/1998/namespace}id"
root = Path(__file__).resolve().parent.parent
files = sorted((root / "data" / "tei").rglob("*.xml"))
if not files:
    sys.exit("no TEI files found")

problems = []
seen_ids = {}
all_refs = []
uncertain = []
total = 0

for f in files:
    rel = f.relative_to(root)
    try:
        tree = ET.parse(f)
    except ET.ParseError as e:
        problems.append(f"{rel}: {e}")
        continue
    entries = tree.getroot().findall(".//tei:entry", NS)
    total += len(entries)
    for entry in entries:
        eid = entry.get(XML_ID)
        orth = entry.find(".//tei:orth", NS)
        if not eid:
            problems.append(f"{rel}: entry without xml:id")
        elif eid in seen_ids:
            problems.append(f"{rel}: duplicate xml:id '{eid}' (first seen in {seen_ids[eid]})")
        else:
            seen_ids[eid] = str(rel)
        if orth is None or not (orth.text or "").strip():
            problems.append(f"{rel}: entry {eid} without headword")
        if entry.get("cert") or (orth is not None and orth.get("cert")):
            uncertain.append(f"{eid} ({rel})")
        for ref in entry.findall(".//tei:ref", NS):
            target = ref.get("target", "")
            if target.startswith("#"):
                all_refs.append((eid, target[1:], str(rel)))
    print(f"{rel}: {len(entries)} entries")

if problems:
    print("\n".join(problems), file=sys.stderr)
    sys.exit(1)

open_refs = [f"{src} -> #{tgt}" for src, tgt, _ in all_refs if tgt not in seen_ids]
print(f"ok: {total} entries in {len(files)} file(s)")
if uncertain:
    print(f"uncertain readings flagged ({len(uncertain)}): {', '.join(uncertain)}")
if open_refs:
    print(f"open cross-refs not yet encoded ({len(open_refs)}): {', '.join(open_refs)}")
