#!/usr/bin/env python3
"""Check local HTML, CSS, and Markdown targets in the generated static site."""

from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import re
import sys

ROOT = Path(__file__).resolve().parents[1] / "html"
errors: list[str] = []
references = 0


class Links(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.targets: list[str] = []
        self.ids: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attrs = dict(attrs)
        for key in ("href", "src", "action"):
            value = attrs.get(key)
            if value:
                self.targets.append(value)
        style = attrs.get("style") or ""
        self.targets.extend(re.findall(r"url\(['\"]?([^'\")]+)['\"]?\)", style))
        if attrs.get("id"):
            self.ids.add(attrs["id"] or "")


def check_ref(source: Path, value: str, ids: dict[Path, set[str]]) -> None:
    global references
    value = value.strip()
    if not value or value.startswith(("http:", "https:", "mailto:", "tel:", "data:", "javascript:")):
        return
    references += 1
    parsed = urlsplit(value)
    path_part = unquote(parsed.path)
    if path_part.startswith("/"):
        target = ROOT / path_part.lstrip("/")
    elif path_part:
        target = source.parent / path_part
    else:
        target = source
    target = target.resolve()
    if not target.exists():
        errors.append(f"{source.relative_to(ROOT)} -> {value} (missing target)")
        return
    if parsed.fragment and target.suffix.lower() in {".html", ".htm"}:
        known = ids.get(target)
        if known is None:
            parser = Links()
            try:
                parser.feed(target.read_text(encoding="utf-8"))
                known = parser.ids
                ids[target] = known
            except (OSError, UnicodeError):
                known = set()
        if parsed.fragment not in known:
            errors.append(f"{source.relative_to(ROOT)} -> {value} (missing fragment)")


ids: dict[Path, set[str]] = {}
html_files = list(ROOT.rglob("*.html"))
for page in html_files:
    parser = Links()
    parser.feed(page.read_text(encoding="utf-8"))
    ids[page.resolve()] = parser.ids
    for target in parser.targets:
        check_ref(page, target, ids)

for stylesheet in ROOT.rglob("*.css"):
    text = stylesheet.read_text(encoding="utf-8")
    for target in re.findall(r"url\((?:['\"])?([^'\")]+)(?:['\"])?\)", text):
        check_ref(stylesheet, target, ids)

for markdown in ROOT.rglob("*.md"):
    text = markdown.read_text(encoding="utf-8")
    for target in re.findall(r"!?\[[^]]*\]\(([^)]+)\)", text):
        check_ref(markdown, target, ids)

search_index = ROOT / "search" / "search-index.json"
if search_index.exists():
    import json

    for row in json.loads(search_index.read_text(encoding="utf-8")):
        check_ref(ROOT / "search" / "index.html", row.get("href", ""), ids)

uppercase = [p for p in ROOT.rglob("*") if p.is_file() and any(c.isupper() for c in p.name)]
for path in uppercase:
    errors.append(f"{path.relative_to(ROOT)} (filename must be lowercase)")

if errors:
    print(f"Found {len(errors)} site-link/name issue(s) across {references} local references:")
    print("\n".join(f"- {error}" for error in errors))
    sys.exit(1)

print(f"Checked {references} local references across {len(html_files)} HTML pages; all targets and filenames are valid.")
