#!/usr/bin/env python3
"""Render a fountain-conformance AST JSON to static HTML.

Consumes only the normalized AST; never re-parses Fountain source.
"""
import json, sys, html
from pathlib import Path

def esc(s): return html.escape(s, quote=False)

def render_node(n):
    t = n.get("type")
    if t == "scene_heading":
        return f'<p class="scene-heading">{esc(n.get("text",""))}</p>'
    if t == "action":
        return f'<p class="action">{esc(n.get("text",""))}</p>'
    if t == "character":
        return f'<p class="character">{esc(n.get("text",""))}</p>'
    if t == "dialogue":
        return f'<p class="dialogue">{esc(n.get("text",""))}</p>'
    if t == "parenthetical":
        return f'<p class="parenthetical">{esc(n.get("text",""))}</p>'
    if t == "transition":
        return f'<p class="transition">{esc(n.get("text",""))}</p>'
    if t == "centered":
        return f'<p class="centered">{esc(n.get("text",""))}</p>'
    if t == "lyrics":
        return f'<p class="lyrics">{esc(n.get("text",""))}</p>'
    if t == "page_break":
        return '<div class="page-break" data-page-break="true"></div>'
    if t == "note":
        return f'<span class="variant">{esc(n.get("text",""))}</span>'
    if t == "boneyard":
        return f'<div class="boneyard" data-boneyard="true">{esc(n.get("text",""))}</div>'
    if t == "dual_dialogue":
        left = "".join(render_node(c) for c in n.get("left", []))
        right = "".join(render_node(c) for c in n.get("right", []))
        return f'<div class="dual">{left}{right}</div>'
    # Unknown node: emit nothing visible, keep a data attribute for debugging
    return f'<!-- unhandled node type: {esc(str(t))} -->'

def main():
    ast_path, out_path, theme = sys.argv[1], sys.argv[2], sys.argv[3]
    ast = json.loads(Path(ast_path).read_text(encoding="utf-8"))
    body = "".join(render_node(n) for n in ast.get("nodes", []))
    tpl = Path(f"templates/{theme}.html").read_text(encoding="utf-8")
    tpl = tpl.replace("{{TITLE}}", esc(ast.get("title", "Transcript")))
    tpl = tpl.replace("<!-- postprocess.py injects rendered AST here -->", body)
    Path(out_path).write_text(tpl, encoding="utf-8")
    print(f"wrote {out_path}")

if __name__ == "__main__":
    main()
