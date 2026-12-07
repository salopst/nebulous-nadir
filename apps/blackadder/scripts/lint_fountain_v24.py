#!/usr/bin/env python3
"""Lint canonical .fountain files against Fountain House Style v2.4 (Appendix C).

Checks automated/lintable (L) and mechanical agent-checkable rules, emitting
FH-xxx diagnostics with line numbers. Never edits files.
"""

from __future__ import annotations

import argparse
import re
import sys
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

TITLE_ORDER = [
    "title",
    "credit_author",
    "source",
    "assembled from",
    "verified against",
    "notes",
    "copyright",
]
PERMITTED_NOTE_TAGS = {"VARIATION", "INSULT", "NOTE"}
PERMITTED_STATUSES = {"source-assembled", "markup-reviewed", "recording-verified"}
PERMITTED_SCOPES = {
    "MARKUP",
    "METADATA",
    "CAST-XCHECK",
    "CREDITS-SCREEN",
    "AUDIO",
    "BROADCAST-DATE",
}
TYPOGRAPHIC_CHARS = {
    "\u2018": "left single curly quote",
    "\u2019": "right single curly quote",
    "\u201c": "left double curly quote",
    "\u201d": "right double curly quote",
    "\u00a0": "non-breaking space",
    "\u2013": "en dash",
    "\u2014": "em dash",
    "\u2026": "single-character ellipsis",
}


@dataclass
class Issue:
    rule: str
    line: int
    message: str
    advisory: bool = False


def canonical_fountain_files() -> list[Path]:
    return sorted(
        p
        for p in ROOT.rglob("*.fountain")
        if "archived-originals" not in p.parts
        and ".qwen" not in p.parts
        and "html" not in p.parts
    )


def parse_boneyards(lines: list[str]) -> tuple[list[dict], list[Issue]]:
    """Extract /* ... */ boneyard spans with 1-based start/end lines."""
    issues: list[Issue] = []
    boneyards: list[dict] = []
    in_boneyard = False
    start_line = 0
    buf: list[str] = []

    for idx, line in enumerate(lines, 1):
        stripped = line.strip()
        if not in_boneyard and stripped.startswith("/*"):
            in_boneyard = True
            start_line = idx
            buf = [line]
            if "*/" in stripped[2:]:
                in_boneyard = False
                boneyards.append({"start": start_line, "end": idx, "lines": buf})
        elif in_boneyard:
            buf.append(line)
            if "*/" in line:
                in_boneyard = False
                boneyards.append({"start": start_line, "end": idx, "lines": buf})

    if in_boneyard:
        issues.append(Issue("FH-014", start_line, "Unclosed boneyard /*"))
    return boneyards, issues


def classify_boneyard(boneyard: dict) -> str:
    content_lines = []
    for raw in boneyard["lines"]:
        s = raw.replace("/*", "").replace("*/", "").strip()
        if s:
            content_lines.append(s)
    if not content_lines:
        return "unlabelled"
    first = content_lines[0].upper()
    if first.startswith("SET HEADER") or first.startswith("BLACKADDER TRANSCRIPTION SET"):
        return "set_header"
    if first.startswith("DRAMATIS PERSONAE"):
        return "dp"
    if first.startswith(("CLOSING CREDITS", "END CREDITS", "CLOSING MATERIAL", "CAST IN ORDER", "CREDITS")):
        return "credits"
    if first.startswith("TRANSCRIPTION NOTES"):
        return "legacy_notes"
    return f"other:{content_lines[0][:40]}"


def lint_file(path: Path) -> list[Issue]:
    issues: list[Issue] = []

    # FH-001: Valid UTF-8
    try:
        raw_bytes = path.read_bytes()
        text = raw_bytes.decode("utf-8")
    except UnicodeDecodeError as exc:
        return [Issue("FH-001", 1, f"Invalid UTF-8: {exc}")]

    # FH-006: Exactly one trailing newline
    if not text.endswith("\n") or text.endswith("\n\n"):
        issues.append(
            Issue(
                "FH-006",
                max(1, len(text.splitlines())),
                "File must end with exactly one newline",
            )
        )

    lines = text.splitlines()
    if not lines:
        return [Issue("FH-010", 1, "Empty file")]

    # Line-level encoding / whitespace / punctuation checks
    for idx, line in enumerate(lines, 1):
        for ch, label in TYPOGRAPHIC_CHARS.items():
            if ch in line:
                issues.append(Issue("FH-002", idx, f"Disallowed typographic character: {label}"))
        if "©" in line:
            issues.append(Issue("FH-008", idx, "Use (C) instead of ©"))
        if "\t" in line:
            issues.append(Issue("FH-007", idx, "Tab character found; use two-space indentation"))
        if line == "  ":
            issues.append(Issue("FH-024", idx, "Two-space blank line", advisory=True))
        elif line != line.rstrip(" \t"):
            issues.append(Issue("FH-005", idx, "Trailing whitespace"))

    # Title page parsing (FH-010, FH-011, FH-012, FH-019, FH-057, FH-058, FH-060, FH-065)
    title_end = 0
    if not re.match(r"^Title:\s*", lines[0]):
        issues.append(Issue("FH-010", 1, "Title page must start on line 1 with 'Title:'"))
    else:
        seen_slots: list[tuple[int, str, int]] = []
        current_key = ""
        notes_lines: list[tuple[int, str]] = []
        assembled_line: tuple[int, str] | None = None
        verified_line: tuple[int, str] | None = None

        for idx, line in enumerate(lines, 1):
            if line == "":
                title_end = idx
                break
            if line.startswith("/*") or line.startswith(".SCENE") or line.startswith("="):
                issues.append(Issue("FH-019", idx, "Missing blank line after last title-page field"))
                title_end = idx - 1
                break
            m = re.match(r"^([A-Za-z][A-Za-z ]*):\s*(.*)$", line)
            if m and not line.startswith(" "):
                raw_key, val = m.group(1), m.group(2)
                key = raw_key.lower()
                current_key = key
                if key == "draft date":
                    issues.append(
                        Issue("FH-012", idx, "Check Draft date: must not be used for broadcast date", advisory=True)
                    )
                elif key in {"credit", "author"}:
                    slot = TITLE_ORDER.index("credit_author")
                    seen_slots.append((slot, raw_key, idx))
                elif key in TITLE_ORDER:
                    slot = TITLE_ORDER.index(key)
                    seen_slots.append((slot, raw_key, idx))
                    if key == "assembled from":
                        assembled_line = (idx, val)
                    elif key == "verified against":
                        verified_line = (idx, val)
                    elif key == "notes" and val:
                        notes_lines.append((idx, val))
                    elif key == "copyright" and "(c)" in val:
                        issues.append(Issue("FH-008", idx, "Use uppercase (C) in Copyright field"))
            elif current_key == "notes":
                notes_lines.append((idx, line.strip()))
            elif current_key == "assembled from" and assembled_line:
                assembled_line = (assembled_line[0], assembled_line[1] + " " + line.strip())

        # Check title field ordering
        last_slot = -1
        for slot, raw_key, idx in seen_slots:
            if slot < last_slot:
                issues.append(Issue("FH-011", idx, f"Title-page field '{raw_key}:' is out of section 10 order"))
            last_slot = slot

        if assembled_line is None:
            issues.append(Issue("FH-065", 1, "Missing 'assembled from:' title-page field"))
        if verified_line is None:
            issues.append(Issue("FH-065", 1, "Missing 'verified against:' title-page field"))

        # Check Notes sub-fields (Status:, History:, Source ledger:, no "as of" dates)
        status_val: str | None = None
        status_line = 1
        history_ref: str | None = None
        history_ref_line = 1
        ledger_ref: str | None = None
        ledger_ref_line = 1
        for nidx, ntext in notes_lines:
            if re.search(r"\bas of\b|\brev\s+\d", ntext, re.I):
                issues.append(Issue("FH-057", nidx, "Title-page Notes should not contain 'as of' dates or revision numbers"))
            sm = re.match(r"^Status:\s*(.+)$", ntext)
            if sm:
                status_val = sm.group(1).strip()
                status_line = nidx
            elif re.match(r"^STATUS:\s*(.+)$", ntext):
                issues.append(Issue("FH-058", nidx, "Use 'Status:' (not 'STATUS:') in Notes"))
                status_val = re.match(r"^STATUS:\s*(.+)$", ntext).group(1).strip()
                status_line = nidx
            hm = re.match(r"^History:\s*(.+)$", ntext)
            if hm:
                history_ref = hm.group(1).strip()
                history_ref_line = nidx
            lm = re.match(r"^Source ledger:\s*(.+)$", ntext)
            if lm:
                ledger_ref = lm.group(1).strip()
                ledger_ref_line = nidx

        if status_val is None:
            issues.append(Issue("FH-058", 1, "Missing 'Status:' line in title-page Notes"))
        else:
            state = status_val.split(";", 1)[0].strip()
            if state not in PERMITTED_STATUSES:
                issues.append(
                    Issue(
                        "FH-058",
                        status_line,
                        f"Status state '{state}' not in {sorted(PERMITTED_STATUSES)}",
                    )
                )

        if history_ref:
            if not (path.parent / history_ref).exists() and not (ROOT / history_ref).exists():
                issues.append(Issue("FH-060", history_ref_line, f"Referenced History file missing: {history_ref}"))
        if ledger_ref:
            if not (path.parent / ledger_ref).exists() and not (ROOT / ledger_ref).exists():
                issues.append(Issue("FH-060", ledger_ref_line, f"Referenced Source ledger missing: {ledger_ref}"))

    # Boneyards (FH-013, FH-014, FH-064)
    boneyards, by_issues = parse_boneyards(lines)
    issues.extend(by_issues)

    boneyard_line_set: set[int] = set()
    set_header_by = None
    dp_by = None
    credits_by = None
    for by in boneyards:
        for ln in range(by["start"], by["end"] + 1):
            boneyard_line_set.add(ln)
        kind = classify_boneyard(by)
        if kind == "set_header":
            set_header_by = by
        elif kind == "dp":
            dp_by = by
        elif kind == "credits":
            credits_by = by
        elif kind == "legacy_notes":
            issues.append(
                Issue("FH-014", by["start"], "Legacy TRANSCRIPTION NOTES boneyard should be migrated to .history.md")
            )
        else:
            issues.append(Issue("FH-014", by["start"], f"Non-standard boneyard ({kind})"))

    header_file_rev: str | None = None
    if set_header_by is None:
        issues.append(Issue("FH-013", title_end + 1, "Missing SET HEADER boneyard"))
    else:
        for offset, bline in enumerate(set_header_by["lines"]):
            lno = set_header_by["start"] + offset
            s = bline.strip()
            if re.match(r"^STATUS:", s, re.I):
                issues.append(Issue("FH-058", lno, "Remove STATUS from set header boneyard (belongs in title-page Notes)"))
            m_sv = re.match(r"^(set version):\s*(.+)$", s, re.I)
            if m_sv:
                if m_sv.group(1) != "set version":
                    issues.append(Issue("FH-064", lno, f"Header key '{m_sv.group(1)}' must be lowercase 'set version'"))
                if not re.match(r"^\d+\.\d+$", m_sv.group(2).strip()):
                    issues.append(Issue("FH-064", lno, f"set version '{m_sv.group(2).strip()}' must be MAJOR.MINOR"))
            m_fr = re.match(r"^(file rev):\s*(.+)$", s, re.I)
            if m_fr:
                if m_fr.group(1) != "file rev":
                    issues.append(Issue("FH-064", lno, f"Header key '{m_fr.group(1)}' must be lowercase 'file rev'"))
                header_file_rev = m_fr.group(2).strip()
                if not re.match(r"^r\d+$", header_file_rev):
                    issues.append(Issue("FH-064", lno, f"file rev '{header_file_rev}' must use rN format (e.g. r1)"))

    # Check section 10 ordering: set header -> synopsis -> DP -> first scene -> credits
    synopsis_line = next(
        (i for i, l in enumerate(lines, 1) if i > title_end and i not in boneyard_line_set and l.startswith("= ")),
        None,
    )
    first_scene_line = next(
        (i for i, l in enumerate(lines, 1) if i > title_end and i not in boneyard_line_set and l.startswith(".SCENE")),
        None,
    )
    order_points = [
        ("set header", set_header_by["start"] if set_header_by else None),
        ("synopsis", synopsis_line),
        ("Dramatis Personae", dp_by["start"] if dp_by else None),
        ("body", first_scene_line),
        ("closing credits", credits_by["start"] if credits_by else None),
    ]
    prev_pos = 0
    prev_name = ""
    for name, pos in order_points:
        if pos is None:
            continue
        if pos < prev_pos:
            issues.append(Issue("FH-013", pos, f"{name} appears before {prev_name} (violates section 10 order)"))
        prev_pos, prev_name = pos, name

    # Body checks (outside title page and boneyards)
    expected_scene = 1
    script_cues: set[str] = set()
    cue_first_line: dict[str, int] = {}
    last_base_cue: dict[str, str] = {}

    for idx, line in enumerate(lines, 1):
        if idx <= title_end or idx in boneyard_line_set:
            continue

        # FH-003: No double hyphens in script text
        if "--" in line:
            issues.append(Issue("FH-003", idx, "Use spaced hyphen ' - ' instead of '--'"))

        # FH-015: Sequential .SCENE N with blank lines before & after
        if line.startswith(".SCENE"):
            m_sc = re.match(r"^\.SCENE\s+(\d+)\b", line)
            if not m_sc:
                issues.append(Issue("FH-015", idx, f"Malformed .SCENE heading: {line}"))
            else:
                num = int(m_sc.group(1))
                if num != expected_scene:
                    issues.append(Issue("FH-015", idx, f"Expected .SCENE {expected_scene}, found .SCENE {num}"))
                expected_scene = num + 1
            if idx > 1 and lines[idx - 2] != "":
                issues.append(Issue("FH-015", idx, "Missing blank line before .SCENE heading"))
            if idx < len(lines) and lines[idx] != "":
                issues.append(Issue("FH-015", idx, "Missing blank line after .SCENE heading"))
            continue

        # FH-018: Centered text vs forced Transition
        if line.startswith(">"):
            if "<" in line:
                if not line.endswith("<"):
                    issues.append(Issue("FH-018", idx, "Centered text must end with '<' with no trailing characters"))
            else:
                if not re.match(r"^>\s*[A-Z0-9 .:-]+:$", line):
                    issues.append(Issue("FH-018", idx, "Line starts with '>' without closing '<' (neither valid transition nor centered text)"))
            continue

        # FH-023: Lone ~
        if line.strip() == "~":
            issues.append(Issue("FH-023", idx, "Lone '~' is not a portable stanza separator"))

        # FH-034: Legacy uncertainty markers
        if re.search(r"\[\?+\]|\(\?{3,}\)|\(\w+\?\)", line):
            issues.append(Issue("FH-034", idx, "Legacy uncertainty marker; convert to section 4.1 forms ((word??), (??), (... inaudible??))"))

        # FH-035: Inline notes [[TAG]] on one line
        if "[[" in line:
            if "]]" not in line:
                issues.append(Issue("FH-035", idx, "Inline note must stay on one line"))
            for note_m in re.finditer(r"\[\[([^\]]+)\]\]", line):
                body = note_m.group(1).strip()
                tag = body.split(":", 1)[0].strip()
                if tag not in PERMITTED_NOTE_TAGS:
                    issues.append(
                        Issue(
                            "FH-035",
                            idx,
                            f"Inline note tag '{tag[:30]}' not in {sorted(PERMITTED_NOTE_TAGS)}",
                        )
                    )
            # FH-022: Standalone uppercase action directly followed by standalone note
            if line.strip().startswith("[[") and idx > 1:
                prev = lines[idx - 2]
                if prev and prev == prev.upper() and re.search(r"[A-Z]", prev) and not prev.startswith((".", ">", "[[")):
                    issues.append(Issue("FH-022", idx, "Standalone uppercase line immediately before standalone note needs a blank line"))

        # FH-020 / FH-040 / FH-041: Detect Character cues (uppercase line after blank line, followed by non-blank dialogue/parenthetical)
        prev_blank = idx == 1 or lines[idx - 2] == ""
        next_nonblank = idx < len(lines) and lines[idx] != ""
        if prev_blank and next_nonblank and not line.startswith((".", ">", "!", "=", "~", "[[", "(")):
            # Check for cue with colon (FH-020)
            if re.match(r"^[A-Z0-9 \[\]\(\)\.\?'\-]+:\s+\S", line):
                issues.append(Issue("FH-020", idx, f"Cue with colon/inlined dialogue: {line[:50]}"))
            elif line == line.upper() and re.search(r"[A-Z]", line) and not line.endswith(".") and not lines[idx].startswith("[["):
                raw_cue = line.strip()
                is_contd = bool(re.search(r"\s*\(CONT'D\)\s*$", raw_cue))
                cue = re.sub(r"\s*\(CONT'D\)\s*$", "", raw_cue)
                if cue.endswith(":"):
                    issues.append(Issue("FH-020", idx, f"Character cue must not end with colon: {cue}"))
                    cue = cue[:-1].strip()
                base_name = re.sub(r"\s*\([^)]+\)\s*$", "", cue).strip()
                if is_contd and base_name in last_base_cue:
                    # Continuation cue inherits prior extension (e.g. SINGERS (V.O.) -> SINGERS (CONT'D))
                    cue = last_base_cue[base_name]
                else:
                    last_base_cue[base_name] = cue
                script_cues.add(cue)
                cue_first_line.setdefault(cue, idx)

    # FH-040 / FH-041: Cross-check script cues against Dramatis Personae
    if dp_by is not None:
        dp_keys: set[str] = set()
        dp_silent: set[str] = set()
        for offset, bline in enumerate(dp_by["lines"]):
            s = bline.replace("/*", "").replace("*/", "").strip()
            if not s or s.upper().startswith("DRAMATIS PERSONAE"):
                continue
            km = re.match(r"^([A-Z0-9 \[\]\(\)\.\?'\-/&,]+):\s*(.*)$", s)
            if km:
                key = km.group(1).strip()
                desc = km.group(2).lower()
                dp_keys.add(key)
                if "silent" in desc:
                    dp_silent.add(key)
        for cue in sorted(script_cues - dp_keys):
            issues.append(Issue("FH-040", cue_first_line[cue], f"Script cue '{cue}' missing from Dramatis Personae"))
        for unused in sorted(dp_keys - script_cues - dp_silent):
            issues.append(Issue("FH-040", dp_by["start"], f"DP entry '{unused}' not matched to a script cue"))

    # FH-050 / FH-061 / FH-066: History sidecar checks
    history_path = path.parent / f"{path.stem}.history.md"
    if not history_path.exists():
        issues.append(Issue("FH-066", 1, f"Missing history sidecar: {history_path.name}"))
    else:
        hlines = history_path.read_text(encoding="utf-8").splitlines()
        entries = []
        for hidx, hline in enumerate(hlines, 1):
            em = re.match(r"^###\s+(\d{4}-\d{2}-\d{2})\s*\|\s*(r\d+)\s*\|\s*([A-Z]+)\s*\|\s*(\w+)", hline)
            if em:
                entries.append((hidx, em.group(1), em.group(2), em.group(3), em.group(4)))
        if not entries or entries[0][3] != "ASSEMBLY":
            issues.append(Issue("FH-066", 1, f"{history_path.name} must open with an ASSEMBLY entry"))
        if entries:
            latest_rev = entries[-1][2]
            if header_file_rev and latest_rev != header_file_rev:
                issues.append(
                    Issue(
                        "FH-061",
                        1,
                        f"Header file rev '{header_file_rev}' != latest history entry rev '{latest_rev}'",
                    )
                )
            # Check REVIEW entries for permitted scopes and agent restrictions
            has_audio = False
            has_credits = False
            for idx_e, (hidx, _, _, etype, actor) in enumerate(entries):
                if etype == "REVIEW":
                    end_h = entries[idx_e + 1][0] if idx_e + 1 < len(entries) else len(hlines) + 1
                    for sl in hlines[hidx : end_h - 1]:
                        sm = re.match(r"^-\s*Scope:\s*(.+)$", sl.strip())
                        if sm:
                            scopes = [t.strip() for t in sm.group(1).split(",") if t.strip()]
                            for sc in scopes:
                                if sc not in PERMITTED_SCOPES:
                                    issues.append(Issue("FH-050", hidx, f"Invalid review scope token '{sc}' in {history_path.name}"))
                                if actor == "agent" and sc in {"AUDIO", "CREDITS-SCREEN"}:
                                    issues.append(Issue("FH-051", hidx, f"Agent REVIEW must not claim '{sc}' in {history_path.name}"))
                                if sc == "AUDIO":
                                    has_audio = True
                                if sc == "CREDITS-SCREEN":
                                    has_credits = True
            if status_val and status_val.split(";", 1)[0].strip() == "recording-verified":
                if not (has_audio and has_credits):
                    issues.append(
                        Issue("FH-058", status_line, "recording-verified requires both AUDIO and CREDITS-SCREEN in history")
                    )

    return issues


def main() -> int:
    parser = argparse.ArgumentParser(description="Lint .fountain files against House Style v2.4.")
    parser.add_argument("paths", nargs="*", help="Specific .fountain files (defaults to all canonical files)")
    parser.add_argument("--summary", action="store_true", help="Print per-file counts instead of individual diagnostics")
    parser.add_argument("--include-advisory", action="store_true", help="Include advisory (P/A) checks")
    args = parser.parse_args()

    targets = [Path(p) for p in args.paths] if args.paths else canonical_fountain_files()
    total_errors = 0

    for target in targets:
        issues = lint_file(target)
        if not args.include_advisory:
            issues = [i for i in issues if not i.advisory]
        rel = target.resolve().relative_to(ROOT) if target.resolve().is_relative_to(ROOT) else target
        total_errors += len(issues)
        if args.summary:
            by_rule: dict[str, int] = {}
            for issue in issues:
                by_rule[issue.rule] = by_rule.get(issue.rule, 0) + 1
            breakdown = ", ".join(f"{k}:{v}" for k, v in sorted(by_rule.items()))
            status = "PASS" if not issues else f"{len(issues)} issues ({breakdown})"
            print(f"{rel}: {status}")
        else:
            if not issues:
                print(f"{rel}: PASS")
            else:
                print(f"=== {rel} ({len(issues)} issues) ===")
                for issue in issues:
                    print(f"  {issue.rule} failed at line {issue.line}: {issue.message}")

    return 1 if total_errors else 0


if __name__ == "__main__":
    sys.exit(main())
