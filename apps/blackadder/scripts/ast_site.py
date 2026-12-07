"""Generate and render validated AST for transcript pages."""

from __future__ import annotations

import html
import json
import os
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_CLI = ROOT.parents[2] / "fountain-conformance" / "dist" / "cli.js"
DEFAULT_ADAPTER = ROOT.parents[2] / "fountain-js" / "dist" / "index.js"


def generate_ast(source: Path, target: Path) -> tuple[dict, dict]:
    cli = Path(os.environ.get("FOUNTAIN_CONFORMANCE_CLI", str(DEFAULT_CLI)))
    adapter = Path(os.environ.get("FOUNTAIN_JS_PATH", str(DEFAULT_ADAPTER)))
    if not cli.is_file():
        raise RuntimeError(f"AST CLI not found: {cli}. Build fountain-conformance first.")
    if not adapter.is_file():
        raise RuntimeError(f"Fountain adapter not found: {adapter}. Build fountain-js first.")
    ast_path = target.with_suffix(".ast.json")
    validation_path = target.with_suffix(".validation.json")
    result = subprocess.run(
        [
            "node",
            str(cli),
            "ast",
            "--adapter",
            str(adapter),
            str(source),
            str(ast_path),
            "--validation",
            str(validation_path),
        ],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=False,
    )
    if result.returncode:
        raise RuntimeError(f"AST generation failed for {source}:\n{result.stderr or result.stdout}")
    return (
        json.loads(ast_path.read_text(encoding="utf-8")),
        json.loads(validation_path.read_text(encoding="utf-8")),
    )


def rich_text(content: dict) -> str:
    pieces: list[str] = []
    for span in content.get("spans", []):
        value = html.escape(span["text"], quote=False).replace("\n", "<br>")
        styles = set(span.get("styles", []))
        if "underline" in styles:
            value = f"<u>{value}</u>"
        if "italic" in styles:
            value = f"<em>{value}</em>"
        if "bold" in styles:
            value = f"<strong>{value}</strong>"
        pieces.append(value)
    for note in content.get("notes", []):
        pieces.append(f'<span class="note inline-note" role="note">[{html.escape(note["text"])}]</span>')
    return "".join(pieces)


def speech(parts: list[dict]) -> str:
    blocks: list[str] = []
    for part in parts:
        value = rich_text(part["content"])
        element_type = part["type"]
        if element_type == "note":
            blocks.append(f'<aside class="note" role="note">{value}</aside>')
        elif element_type == "lyrics":
            blocks.append(f'<p class="dialogue lyrics">{value}</p>')
        else:
            blocks.append(f'<p class="{html.escape(element_type, quote=True)}">{value}</p>')
    return "\n".join(blocks)


def scene_anchor(number: int, value: str | None) -> str:
    if value:
        return re.sub(r"[^A-Za-z0-9_.-]+", "-", value)
    return str(number)


def render_ast_body(document: dict) -> str:
    blocks: list[str] = []
    scene_number = 0
    scene_open = False
    for element in document["elements"]:
        element_type = element["type"]
        if element_type == "scene_heading":
            if scene_open:
                blocks.append("</section>")
            scene_number += 1
            anchor = scene_anchor(scene_number, element.get("number"))
            blocks.append(f'<section class="scene" id="scene-{html.escape(anchor, quote=True)}">')
            blocks.append(f'<h3 class="scene-heading">{rich_text(element["content"])}</h3>')
            scene_open = True
            continue
        if element_type == "dual_dialogue":
            blocks.append(
                '<div class="dual-dialogue">'
                f'<div class="dual-column">{speech(element["left"])}</div>'
                f'<div class="dual-column">{speech(element["right"])}</div>'
                "</div>"
            )
            continue
        if element_type == "page_break":
            blocks.append('<hr class="page-break">')
            continue
        content = element.get("content", {})
        value = rich_text(content)
        if element_type == "action":
            blocks.append(f'<p class="action">{value}</p>')
        elif element_type in {"character", "dialogue", "parenthetical"}:
            blocks.append(f'<p class="{element_type}">{value}</p>')
        elif element_type == "lyrics":
            blocks.append(f'<p class="dialogue lyrics">{value}</p>')
        elif element_type == "transition":
            blocks.append(f'<p class="transition">{value}</p>')
        elif element_type == "centered":
            blocks.append(f'<p class="action centered">{value}</p>')
        elif element_type == "note":
            blocks.append(f'<aside class="note" role="note">{value}</aside>')
        elif element_type == "section":
            level = min(6, max(2, int(element.get("depth", 1)) + 1))
            blocks.append(f'<h{level} class="section">{value}</h{level}>')
        elif element_type == "synopsis":
            blocks.append(f'<p class="synopsis">{value}</p>')
        elif element_type == "boneyard":
            label = element.get("label") or "Editorial boneyard"
            blocks.append(
                f'<details class="boneyard"><summary>{html.escape(label)}</summary>'
                f'<pre>{html.escape(content.get("text", ""), quote=False)}</pre></details>'
            )
        elif element_type == "unknown":
            blocks.append(f'<p class="unknown">{value}</p>')
    if scene_open:
        blocks.append("</section>")
    return "\n".join(blocks)


def search_text_from_ast(document: dict | None) -> str:
    if document is None:
        return ""

    def texts(elements: list[dict]) -> list[str]:
        values: list[str] = []
        for element in elements:
            if element["type"] == "boneyard":
                continue
            if element["type"] == "dual_dialogue":
                values.extend(texts(element["left"]))
                values.extend(texts(element["right"]))
            elif "content" in element:
                values.append(element["content"].get("text", ""))
        return values

    return "\n".join(value for value in texts(document["elements"]) if value)
