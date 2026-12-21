#!/usr/bin/env python3
"""Validate Wordhoard TEI P5 files against the compiled TEI ODD (wordhoard.odd.xml)."""
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

from compile_odd import compile_odd

NS = {"tei": "http://www.tei-c.org/ns/1.0"}
TEI_NS = "{http://www.tei-c.org/ns/1.0}"
XML_ID = "{http://www.w3.org/XML/1998/namespace}id"
root = Path(__file__).resolve().parent.parent

# 1. Compile the ODD first (define -> generate)
odd = compile_odd(root)
allowed_elements = odd["elements"]

files = sorted(
    f for f in (root / "data" / "tei").rglob("*.xml") if not f.name.endswith(".odd.xml")
)
if not files:
    sys.exit("no TEI dictionary files found")

problems = []
seen_ids = {}
all_refs = []
uncertain = []
total = 0


def local_name(tag: str) -> str:
    return tag[len(TEI_NS):] if tag.startswith(TEI_NS) else tag


def attr_key(k: str) -> str:
    return "xml:id" if k == XML_ID else k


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

        # Validate every element inside <entry> against the compiled ODD
        for el in entry.iter():
            lname = local_name(el.tag)
            if lname not in allowed_elements:
                problems.append(f"{rel} ({eid}): undeclared element <{lname}> (not in wordhoard.odd.xml)")
                continue
            spec_attrs = allowed_elements[lname]["attributes"]
            present = {attr_key(k): v for k, v in el.attrib.items()}
            for req_a, info in spec_attrs.items():
                if info["usage"] == "req" and req_a not in present:
                    problems.append(f"{rel} ({eid}): <{lname}> missing required @{req_a}")
            for k, v in present.items():
                if k not in spec_attrs:
                    problems.append(f"{rel} ({eid}): <{lname}> has undeclared attribute @{k}")
                elif spec_attrs[k]["values"] and v not in spec_attrs[k]["values"]:
                    problems.append(
                        f"{rel} ({eid}): <{lname} @{k}='{v}'> not in allowed {spec_attrs[k]['values']}"
                    )

        for ref in entry.findall(".//tei:ref", NS):
            target = ref.get("target", "")
            if target.startswith("#"):
                all_refs.append((eid, target[1:], str(rel)))
    print(f"{rel}: {len(entries)} entries")

if problems:
    print("\n".join(problems), file=sys.stderr)
    sys.exit(1)

open_refs = [f"{src} -> #{tgt}" for src, tgt, _ in all_refs if tgt not in seen_ids]
print(f"ok: {total} entries in {len(files)} file(s) validated against ODD ({len(allowed_elements)} elements)")
if uncertain:
    print(f"uncertain readings flagged ({len(uncertain)}): {', '.join(uncertain)}")
if open_refs:
    print(f"open cross-refs not yet encoded ({len(open_refs)}): {', '.join(open_refs)}")
