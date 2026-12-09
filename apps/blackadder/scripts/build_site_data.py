#!/usr/bin/env python3
"""Build static transcript pages and the local-search index from canonical sources."""

from __future__ import annotations

import html
import json
import os
import re
from pathlib import Path

from ast_site import generate_ast, render_ast_body, search_text_from_ast

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "html"
CONTENT_ROOT = Path(os.environ.get("BLACKADDER_CONTENT", str(ROOT / "content" / "blackadder")))
TRANSCRIPTS = SITE / "transcripts"
PROFILES = SITE / "characters" / "profiles"


def parse_frontmatter(text: str) -> tuple[dict[str, object], str]:
    """Parse the simple JSON-compatible YAML subset used by character profiles."""
    if not text.startswith("---\n"):
        return {}, text
    end = text.find("\n---\n", 4)
    if end < 0:
        return {}, text
    values: dict[str, object] = {}
    for line in text[4:end].splitlines():
        key, separator, value = line.partition(":")
        if not separator:
            continue
        value = value.strip()
        try:
            values[key.strip()] = json.loads(value)
        except json.JSONDecodeError:
            values[key.strip()] = value.strip("\"'")
    return values, text[end + 5 :]


def valid_character_images(info: dict[str, object], source: Path) -> list[str]:
    """Return existing local PNG paths declared in a character profile's image field."""
    raw_image = info.get("image", "")
    candidates = raw_image if isinstance(raw_image, list) else [raw_image]
    valid: list[str] = []
    for item in candidates:
        path_str = str(item or "").strip()
        if not path_str or not path_str.lower().endswith(".png"):
            continue
        target = (source.parent / path_str).resolve()
        if target.is_file():
            valid.append(path_str)
    return valid


def is_renderable_character(info: dict[str, object], source: Path) -> bool:
    """Require a non-stub profile with at least one valid local PNG image."""
    if info.get("stub") is True or info.get("render") is False:
        return False
    return bool(valid_character_images(info, source))


def character_records() -> list[dict[str, object]]:
    records: list[dict[str, object]] = []
    for source in sorted((SITE / "characters").glob("*.md")):
        raw = source.read_text(encoding="utf-8")
        info, body = parse_frontmatter(raw)
        if not is_renderable_character(info, source):
            continue
        title_match = re.search(r"^#{1,6}\s+(.+)$", body, flags=re.M)
        title = str(info.get("name") or (title_match.group(1).strip() if title_match else source.stem.title()))
        summary_match = re.search(r"^#{2,6}\s+Biography\s*$\s*(.+?)(?:\n\s*\n|$)", body, flags=re.M | re.S)
        if summary_match:
            summary = summary_match.group(1).strip()
        else:
            visible = re.sub(r"^\[← Character index\].*$", "", body, flags=re.M)
            visible = re.sub(r"!\[[^]]*\]\([^)]+\)", "", visible)
            paragraphs = [part.strip() for part in re.split(r"\n\s*\n", visible) if part.strip() and not part.lstrip().startswith("#")]
            summary = paragraphs[0] if paragraphs else "Character biography draft."
        summary = re.sub(r"\s+", " ", re.sub(r"\[([^]]+)\]\([^)]+\)", r"\1", summary))
        roles = info.get("role", [])
        if isinstance(roles, str):
            roles = [roles]
        raw_nickname = info.get("nickname", "")
        nickname = ", ".join(map(str, raw_nickname)) if isinstance(raw_nickname, list) else str(raw_nickname)
        images = valid_character_images(info, source)
        image = images[0] if images else ""
        records.append({
            "name": title, "series": str(info.get("series", "")),
            "era": str(info.get("era", "")), "period": str(info.get("period", "")),
            "role": roles if isinstance(roles, list) else [], "nickname": nickname,
            "actor": str(info.get("actor", "")), "in": str(info.get("in", "")), "image": image,
            "draft": bool(info.get("draft", True)), "summary": summary,
            "href": f"profiles/{source.stem}.html", "source": source.name,
        })
    extra_path = SITE / "characters" / "roster-extras.json"
    if extra_path.exists():
        extras = json.loads(extra_path.read_text(encoding="utf-8"))
        for record in extras:
            record = dict(record)
            record["href"] = f"drammatis-personae.html#era-{record['era']}"
            record["source"] = "roster-extras.json"
            records.append(record)
    return records


def image_label(image: str) -> tuple[str, str]:
    if "/assets/ba-" in image:
        return "series-art", "Series artwork"
    if any(name in image for name in ("s01-percy-blackadder-baldrick", "s02-bob-and-lord-percy")):
        return "group-portrait", "Group portrait"
    return "portrait", "Character portrait"


def character_card(record: dict[str, object]) -> str:
    name = str(record.get("name", "Character"))
    image = str(record.get("image", ""))
    series = str(record.get("series", ""))
    era = str(record.get("era", ""))
    kind, label = image_label(image)
    roles = record.get("role", [])
    if isinstance(roles, str):
        roles = [roles]
    role_html = "".join(f'<li>{html.escape(str(role))}</li>' for role in roles)
    extras = []
    if record.get("nickname"):
        extras.append(f'<span><b>Also known as</b>{html.escape(str(record["nickname"]))}</span>')
    if record.get("actor"):
        extras.append(f'<span><b>Portrayed by</b>{html.escape(str(record["actor"]))}</span>')
    if record.get("source") == "roster-extras.json":
        profile_status = "Catalogue entry"
    else:
        profile_status = "Biography draft" if record.get("draft") else "Biography profile"
    extras.append(f'<span><b>Profile</b>{profile_status}</span>')
    if record.get("in"):
        extras.append(f'<span><b>Appears in</b>{html.escape(str(record["in"]))}</span>')
    image_html = (f'<div class="profile-img character-portrait {kind}"><img src="{html.escape(image, quote=True)}" '
                  f'alt="{html.escape(name, quote=True)} — {label.lower()}" loading="lazy"><span class="portrait-label">{label}</span></div>') if image else ''
    period = f'{series.upper()} · {record.get("period", era.title())}'
    href = str(record.get("href", "#"))
    return (f'<a class="profile-card" href="{html.escape(href, quote=True)}" data-era="{html.escape(era, quote=True)}" '
            f'data-series="{html.escape(series, quote=True)}">{image_html}<div class="profile-content">'
            f'<span class="profile-era">{html.escape(period)}</span><h2>{html.escape(name)}</h2>'
            f'<ul class="character-roles">{role_html}</ul><p>{html.escape(str(record.get("summary", "")))}</p>'
            f'<div class="character-meta">{"".join(extras)}</div></div></a>')


def build_character_catalog() -> None:
    catalog_path = SITE / "characters" / "characters.html"
    page = catalog_path.read_text(encoding="utf-8")
    records = character_records()
    cards = "\n      ".join(character_card(record) for record in records)
    page = re.sub(r"<!-- CHARACTER CARDS:.*?<!-- CHARACTER CARDS END -->", f"<!-- CHARACTER CARDS: generated by build_site_data.py -->\n      {cards}\n      <!-- CHARACTER CARDS END -->", page, flags=re.S)
    links = "\n        ".join(f'<li><a href="profiles/{html.escape(str(record["source"][:-3]), quote=True)}.html">{html.escape(str(record["name"]))}</a></li>' for record in records if str(record.get("source", "")).endswith(".md"))
    page = re.sub(r"<!-- PROFILE LINKS:.*?<!-- PROFILE LINKS END -->", f"<!-- PROFILE LINKS: generated from character Markdown. -->\n        {links}\n        <!-- PROFILE LINKS END -->", page, flags=re.S)
    page = re.sub(r'(<span class="people-count"[^>]*>).*?(</span>)', rf'\g<1>{len(records)} CHARACTERS\g<2>', page)
    catalog_path.write_text(page, encoding="utf-8")


def fountain_body(source: Path, target: Path) -> tuple[dict, dict]:
    return generate_ast(source, target)


def metadata(text: str) -> tuple[str, str]:
    title_match = re.search(r"^Title:\s*(.+)$", text, flags=re.M)
    synopsis_match = re.search(r"^=\s*(.+)$", text, flags=re.M)
    title = title_match.group(1).strip() if title_match else "Blackadder transcript"
    synopsis = synopsis_match.group(1).strip() if synopsis_match else ""
    return title, synopsis


def markdown_to_html(text: str) -> tuple[str, str]:
    """Render the deliberately small Markdown subset used by the character drafts."""
    text = re.sub(r"^\[← Character index\]\(characters\.html\)\s*\n\s*\n", "", text)
    frontmatter = ""
    if text.startswith("---\n"):
        end = text.find("\n---\n", 4)
        if end >= 0:
            frontmatter, text = text[4:end], text[end + 5 :]
    else:
        # A few early drafts kept all metadata on one heading line without YAML fences.
        text = re.sub(r"^####\s+name:.*$", "", text, flags=re.M)
        text = re.sub(
            r"^(?:name|role|nickname|in|actor|draft|hero-image):.*(?:\n|$)",
            "",
            text,
            flags=re.M,
        )
    title = ""
    for line in text.splitlines():
        match = re.match(r"^#{1,6}\s+(.+)$", line)
        if match:
            title = match.group(1).strip()
            break
    title = title or "Character biography draft"

    def inline(value: str) -> str:
        value = html.escape(value, quote=False)
        value = re.sub(r"!\[([^]]*)\]\(([^)]+)\)", r'<img alt="\1" src="\2">', value)
        value = re.sub(r"\[([^]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', value)
        value = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", value)
        value = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<em>\1</em>", value)
        value = re.sub(r"`([^`]+)`", r"<code>\1</code>", value)
        # Resolve image and source links from the generated profile directory.
        value = value.replace('src="../images/', 'src="../../images/')
        value = value.replace('src="../assets/', 'src="../../assets/')
        value = value.replace('href="characters.html"', 'href="../characters.html"')
        return value

    blocks: list[str] = []
    paragraph: list[str] = []

    def flush() -> None:
        if paragraph:
            blocks.append("<p>" + inline(" ".join(paragraph)) + "</p>")
            paragraph.clear()

    for line in text.splitlines():
        stripped = line.strip()
        if not stripped:
            flush()
        elif stripped.startswith("[← Character index]"):
            flush()
        elif stripped.startswith("---") or stripped.startswith("***"):
            flush()
            blocks.append("<hr>")
        elif re.match(r"^#{1,6}\s+", stripped):
            flush()
            level = len(stripped) - len(stripped.lstrip("#"))
            heading = re.sub(r"^#{1,6}\s+", "", stripped)
            blocks.append(f"<h{level}>{inline(heading)}</h{level}>")
        elif stripped.startswith("> "):
            flush()
            blocks.append(f"<blockquote>{inline(stripped[2:])}</blockquote>")
        else:
            paragraph.append(stripped)
    flush()
    return title, "\n".join(blocks)


def build_profiles() -> None:
    PROFILES.mkdir(parents=True, exist_ok=True)
    for source in sorted((SITE / "characters").glob("*.md")):
        raw = source.read_text(encoding="utf-8")
        info, _ = parse_frontmatter(raw)
        out_path = PROFILES / f"{source.stem}.html"
        if not is_renderable_character(info, source):
            if out_path.exists():
                out_path.unlink()
            continue
        title, body = markdown_to_html(raw)
        series = str(info.get("series", ""))
        facts = []
        for key, label in (("series", "Series"), ("period", "Period"), ("role", "Role"), ("nickname", "Also known as"), ("actor", "Portrayed by"), ("in", "Appears in")):
            value = info.get(key)
            if value:
                rendered = ", ".join(map(str, value)) if isinstance(value, list) else str(value).upper() if key == "series" else str(value)
                facts.append(f'<div><dt>{label}</dt><dd>{html.escape(rendered)}</dd></div>')
        fact_panel = f'<dl class="character-facts">{"".join(facts)}</dl>' if facts else ""
        page = f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{html.escape(title)} | Blackadder Characters</title>
  <link rel="stylesheet" href="../../styles/site.css">
</head>
<body class="character-page {html.escape(series, quote=True)}">
  <header class="site-header"><div class="header-inner">
    <a class="site-logo" href="../../index.html">Blackadder <span>Transcripts</span></a>
    <nav class="site-links" aria-label="Main navigation">
      <a href="../../index.html">Episodes</a><a href="../characters.html">Characters</a>
      <a href="../../quiz/index.html">Quizzes</a><a href="../../search/index.html">Search</a>
      <a href="../../fun.html">Fun</a><a href="../../about.html">About</a>
    </nav>
  </div></header>
  <main class="container character-profile">
    <p><a href="../characters.html">← Character index</a></p>
    {fact_panel}
    <article>{body}</article>
    <p class="source-link"><a href="../{source.name}">View Markdown source</a></p>
  </main>
<footer class="site-footer">Unofficial fan transcriptions. Blackadder is (c) the BBC and its writers. Something wrong? <a href="../../takedown/index.html">Corrections and takedowns</a>.</footer>
</body>
</html>
'''
        (PROFILES / f"{source.stem}.html").write_text(page, encoding="utf-8")


def build_image_gallery() -> None:
    image_dir = SITE / "images"
    images = [(path.name, path.name) for path in image_dir.iterdir() if path.suffix.lower() == ".png"]
    composite = SITE / "assets" / "ba-combined.png"
    if composite.exists():
        images.append(("../assets/ba-combined.png", "ba-combined"))
    images.sort(key=lambda item: item[1])
    rows = []
    for href, name in images:
        label = Path(name).stem.replace("-", " ").title()
        rows.append(
            f'      <li><a href="{href}"><img src="{href}" alt="{html.escape(label)}" '
            f'loading="lazy" width="220"> {html.escape(label)}</a></li>'
        )
    page = f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Character Image Library | Blackadder Transcripts</title>
  <link rel="stylesheet" href="../styles/site.css">
</head>
<body>
  <header class="site-header"><div class="header-inner">
    <a class="site-logo" href="../index.html">Blackadder <span>Transcripts</span></a>
    <nav class="site-links" aria-label="Main navigation">
      <a href="../index.html">Episodes</a><a href="../characters/characters.html">Characters</a>
      <a href="../quiz/index.html">Quizzes</a><a href="../search/index.html">Search</a>
      <a href="../fun.html">Fun</a><a href="../about.html">About</a>
    </nav>
  </div></header>
  <main class="container">
    <p><a href="../characters/characters.html">← Character index</a></p>
    <header class="section-header">
      <h1>Character image library</h1>
      <p>PNG artwork available to the character profiles and site prototype.</p>
    </header>
    <ul class="biography-links">{''.join(rows)}
    </ul>
  </main>
<footer class="site-footer">Unofficial fan transcriptions. Blackadder is (c) the BBC and its writers. Something wrong? <a href="../takedown/index.html">Corrections and takedowns</a>.</footer>
</body>
</html>
'''
    (image_dir / "index.html").write_text(page, encoding="utf-8")


SERIES = [
    {"key": "s01", "slug": "the-black-adder", "title": "The Black Adder", "year": "1983", "period": "The Late Middle Ages", "era": "medieval", "art": "ba-1.png", "tone": "red", "blurb": "Prince Edmund navigates a volatile medieval court, helped by the dim but devoted Baldrick and the hapless Lord Percy."},
    {"key": "s02", "slug": "blackadder-ii", "title": "Blackadder II", "year": "1986", "period": "The Elizabethan court", "era": "elizabethan", "art": "ba-2.png", "tone": "green", "blurb": "Lord Edmund Blackadder serves at the court of Queen Elizabeth I, where ambition, danger, and elaborate schemes are daily business."},
    {"key": "s03", "slug": "blackadder-the-third", "title": "Blackadder the Third", "year": "1987", "period": "The Regency", "era": "regency", "art": "ba-3.png", "tone": "blue", "blurb": "As the sharp-witted butler to the Prince Regent, Blackadder tries to turn his proximity to power into a better life."},
    {"key": "s04", "slug": "blackadder-goes-forth", "title": "Blackadder Goes Forth", "year": "1989", "period": "The First World War", "era": "ww1", "art": "ba-4.png", "tone": "orange", "blurb": "Captain Blackadder and his fellow officers face the absurdities and danger of life on the Western Front."},
]


def series_page(series: dict[str, str], catalog: dict[str, str], records: list[dict[str, object]]) -> str:
    number = int(series["key"][-1])
    episodes = [(key, title) for key, title in catalog.items() if key.startswith(series["key"])]
    episode_rows = "\n".join(
        f'<li><a class="series-episode" href="../transcripts/{html.escape(key)}.html"><span class="episode-number">{int(key[-2:]):02d}</span><span>{html.escape(title)}</span><span class="episode-arrow">Read transcript →</span></a></li>'
        for key, title in episodes
    )
    people = [record for record in records if record.get("series") == series["key"]]
    people_rows = "\n".join(
        f'<li><a href="../characters/{html.escape(str(record["href"]), quote=True)}">{html.escape(str(record["name"]))}</a><span>{html.escape(", ".join(map(str, record.get("role", []))) if isinstance(record.get("role", []), list) else str(record.get("role", "")))}</span></li>'
        for record in people
    )
    prev_next = []
    if number > 1:
        prev_next.append(f'<a href="{SERIES[number - 2]["slug"]}.html">← {html.escape(SERIES[number - 2]["title"])}</a>')
    if number < len(SERIES):
        prev_next.append(f'<a href="{SERIES[number]["slug"]}.html">{html.escape(SERIES[number]["title"])} →</a>')
    neighbour_links = "<span> · </span>".join(prev_next)
    if neighbour_links:
        neighbour_links += '<span> · </span>'
    neighbour_links += '<a href="../index.html">All episodes ↑</a>'
    return f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{html.escape(series["title"])} | Blackadder Transcripts</title>
  <link rel="stylesheet" href="../styles/site.css">
</head>
<body class="series-page series-{series["key"]}">
  <header class="site-header"><div class="header-inner">
    <a class="site-logo" href="../index.html">Blackadder <span>Transcripts</span></a>
    <nav class="site-links" aria-label="Main navigation"><a href="../index.html">Episodes</a><a href="../characters/characters.html">Characters</a><a href="../quiz/index.html">Quizzes</a><a href="../search/index.html">Search</a><a href="../fun.html">Fun</a><a href="../about.html">About</a></nav>
  </div></header>
  <main class="container series-landing">
    <p class="series-breadcrumb"><a href="../index.html">Episode catalogue</a> / Series {number}</p>
    <section class="series-hero">
      <div class="series-hero-copy">
        <span class="series-kicker">Series {number} · {html.escape(series["period"])} · {html.escape(series["year"])}</span>
        <h1>{html.escape(series["title"])}</h1>
        <p>{html.escape(series["blurb"])}</p>
        <a class="series-primary-link" href="#episodes">Explore {len(episodes)} episode transcripts ↓</a>
      </div>
      <img src="../assets/{html.escape(series["art"], quote=True)}" alt="{html.escape(series["title"], quote=True)} series artwork">
    </section>
    <div class="series-content-grid">
      <section id="episodes" class="series-section" aria-labelledby="episodes-heading">
        <header><span class="series-kicker">The episode guide</span><h2 id="episodes-heading">Transcripts</h2></header>
        <ol class="series-episode-list">{episode_rows}</ol>
      </section>
      <aside class="series-section series-people" aria-labelledby="people-heading">
        <header><span class="series-kicker">The dramatis personae</span><h2 id="people-heading">Characters</h2></header>
        <ul>{people_rows}</ul>
        <a class="series-secondary-link" href="../characters/characters.html?era={html.escape(series["era"], quote=True)}">Browse all characters →</a>
      </aside>
    </div>
    <nav class="series-neighbours" aria-label="Other series">{neighbour_links}</nav>
  </main>
<footer class="site-footer">Unofficial fan transcriptions. Blackadder is (c) the BBC and its writers. Something wrong? <a href="../takedown/index.html">Corrections and takedowns</a>.</footer>
</body>
</html>
'''


def build_series_pages() -> None:
    directory = SITE / "series"
    directory.mkdir(parents=True, exist_ok=True)
    catalog = episode_catalog()
    records = character_records()
    for series in SERIES:
        (directory / f'{series["slug"]}.html').write_text(series_page(series, catalog, records), encoding="utf-8")
    index = SITE / "index.html"
    page = index.read_text(encoding="utf-8")
    for number, series in enumerate(SERIES, 1):
        page = page.replace(f'href="#season-{number}" class="season-card"', f'href="series/{series["slug"]}.html" class="season-card"')
        page = page.replace(f'<span class="card-subtitle">6 EPISODES &rarr;</span>', f'<span class="card-subtitle">Explore series &rarr;</span>', 1)
    index.write_text(page, encoding="utf-8")


def file_key(path: Path) -> str:
    stem = path.stem.lower()
    if stem.startswith("s"):
        return stem
    return stem


def episode_catalog() -> dict[str, str]:
    """Read episode links and visible titles from the catalogue."""
    source = (SITE / "index.html").read_text(encoding="utf-8")
    found: dict[str, str] = {}
    pattern = re.compile(
        r'<a\s+href="transcripts/([a-z0-9-]+)\.html"[^>]*>(.*?)</a>',
        flags=re.S | re.I,
    )
    for key, label in pattern.findall(source):
        visible = html.unescape(re.sub(r"<[^>]+>", "", label)).strip()
        found[key.lower()] = re.sub(r"^\d+\.\s*", "", visible)
    return found


def document_page(key: str, title: str, synopsis: str, body: dict | None, validation: dict | None) -> str:
    if body:
        content = render_ast_body(body)
        status = '<p class="draft-label">AST validated · editorial wording may need recording review.</p>'
        formats = (
            f'<p class="transcript-formats"><a href="{key}.ast.json">AST</a> · '
            f'<a href="{key}.validation.json">Validation report</a> · '
            '<button type="button" id="toggle-notes" aria-pressed="false">Show notes</button></p>'
        )
    else:
        content = '<p>This episode does not have a Fountain draft yet.</p>'
        status = '<p class="draft-label">Transcript in progress</p>'
        formats = ''
    page = f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{html.escape(title)} | Blackadder Transcripts</title>
  <link rel="stylesheet" href="../styles/site.css">
  <link rel="stylesheet" href="../styles/fountain.css">
</head>
<body>
  <header class="site-header"><div class="header-inner">
    <a class="site-logo" href="../index.html">Blackadder <span>Transcripts</span></a>
    <nav class="site-links" aria-label="Main navigation">
      <a href="../index.html">Episodes</a><a href="../characters/characters.html">Characters</a>
      <a href="../quiz/index.html">Quizzes</a><a href="../search/index.html">Search</a>
      <a href="../fun.html">Fun</a><a href="../about.html">About</a>
    </nav>
  </div></header>
  <main class="container transcript-page">
    <p><a href="../index.html">← Episode catalogue</a></p>
    <h1>{html.escape(title)}</h1>
    {status}
    {f'<p class="transcript-synopsis">{html.escape(synopsis)}</p>' if synopsis else ''}
    {formats}
    <article class="script">{content}</article>
  </main>
  <footer class="site-footer">Unofficial fan transcriptions. Blackadder is (c) the BBC and its writers. Something wrong? <a href="../takedown/index.html">Corrections and takedowns</a>.</footer>
  <script>
    (() => {{
      const button = document.getElementById('toggle-notes');
      if (!button) return;
      button.addEventListener('click', () => {{
        const script = document.querySelector('.script');
        const visible = script.classList.toggle('show-notes');
        button.setAttribute('aria-pressed', String(visible));
        button.textContent = visible ? 'Hide notes' : 'Show notes';
      }});
    }})();
  </script>
</body>
</html>
'''
    return "\n".join(line.rstrip() for line in page.splitlines()) + "\n"


def build_transcripts() -> dict[str, dict[str, str]]:
    catalog = episode_catalog()
    sources: dict[str, Path] = {}
    fountain_files = sorted(
        CONTENT_ROOT.glob("**/*.fountain"),
        key=lambda item: (item.stem.endswith("-reviewed"), str(item)),
    )
    special_aliases = {
        "special-01-the-black-adder-pilot": "special-01-1982-pilot",
        "special-03-blackadders-christmas-carol": "special-03-christmas-carol",
    }
    for path in fountain_files:
        if "html" in path.parts:
            continue
        stem = file_key(path)
        match = re.match(r"^(s\d{2}e\d{2})-", stem)
        default_key = match.group(1) if match else stem
        sources.setdefault(special_aliases.get(stem, default_key), path)

    records: dict[str, dict[str, str]] = {}
    TRANSCRIPTS.mkdir(parents=True, exist_ok=True)
    for key, label in catalog.items():
        source = sources.get(key)
        body = None
        validation = None
        synopsis = ""
        title = label
        target = TRANSCRIPTS / f"{key}.html"
        if source:
            text = source.read_text(encoding="utf-8")
            title, synopsis = metadata(text)
            body, validation = fountain_body(source, target)
        target.write_text(document_page(key, title, synopsis, body, validation), encoding="utf-8")
        records[key] = {
            "title": title,
            "synopsis": synopsis,
            "body": search_text_from_ast(body),
            "href": f"../transcripts/{key}.html",
            "kind": "episode",
        }
    return records


def build_search_index(transcripts: dict[str, dict[str, str]]) -> None:
    documents: list[dict[str, str]] = list(transcripts.values())
    for path in sorted((SITE / "characters").glob("*.md")):
        text = path.read_text(encoding="utf-8")
        info, _ = parse_frontmatter(text)
        if not is_renderable_character(info, path):
            continue
        visible = re.sub(r"^---\s*$.*?^---\s*$", "", text, flags=re.M | re.S)
        visible = re.sub(r"^####\s+name:.*$", "", visible, flags=re.M)
        visible = re.sub(r"^(?:name|role|nickname|in|actor|draft|hero-image):.*$", "", visible, flags=re.M)
        visible = re.sub(r"^\[← Character index\].*$", "", visible, flags=re.M)
        visible = re.sub(r"!?(\[[^]]*\])\([^)]+\)", r"\1", visible)
        title_match = re.search(r"^#{1,6}\s+(.+)$", visible, flags=re.M)
        title = title_match.group(1).strip() if title_match else path.stem.replace("-", " ").title()
        documents.append(
            {
                "title": title,
                "synopsis": "Character biography draft",
                "body": visible.strip(),
                "href": f"../characters/profiles/{path.stem}.html",
                "kind": "character",
            }
        )
    out = SITE / "search" / "search-index.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(documents, ensure_ascii=False), encoding="utf-8")


def main() -> None:
    build_character_catalog()
    build_profiles()
    build_image_gallery()
    build_series_pages()
    transcripts = build_transcripts()
    build_search_index(transcripts)
    rendered_chars = sum(
        1
        for path in (SITE / "characters").glob("*.md")
        if is_renderable_character(parse_frontmatter(path.read_text(encoding="utf-8"))[0], path)
    )
    print(f"Built {len(transcripts)} transcript pages and {len(transcripts) + rendered_chars} search documents ({rendered_chars} rendered character profiles).")


if __name__ == "__main__":
    main()
