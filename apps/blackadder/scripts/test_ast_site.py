import json
import tempfile
import unittest
from pathlib import Path

from ast_site import DEFAULT_ADAPTER, DEFAULT_CLI, generate_ast, render_ast_body, search_text_from_ast


def content(text, styles=None):
    return {"text": text, "spans": [{"text": text, "styles": styles or []}], "notes": []}


class AstRenderingTests(unittest.TestCase):
    def test_semantic_rendering_and_search(self):
        document = {
            "elements": [
                {"type": "scene_heading", "number": "1A", "content": content("INT. ROOM - DAY")},
                {"type": "character", "content": content("ALEX")},
                {"type": "dialogue", "content": content("José, por favor.")},
                {
                    "type": "dual_dialogue",
                    "left": [{"type": "character", "content": content("SAM")}],
                    "right": [{"type": "character", "content": content("JO")}],
                },
                {"type": "page_break"},
                {"type": "centered", "content": content("THE END")},
                {"type": "boneyard", "label": "EDITORIAL", "content": content("Secret metadata")},
            ]
        }
        rendered = render_ast_body(document)
        self.assertIn('id="scene-1A"', rendered)
        self.assertIn('class="character"', rendered)
        self.assertIn('class="dual-dialogue"', rendered)
        self.assertIn('class="page-break"', rendered)
        self.assertIn('class="action centered"', rendered)
        self.assertIn('<summary>EDITORIAL</summary>', rendered)
        self.assertIn("José, por favor.", rendered)
        searchable = search_text_from_ast(document)
        self.assertIn("SAM\nJO", searchable)
        self.assertNotIn("Secret metadata", searchable)

    def test_rich_styles_and_inline_notes(self):
        document = {
            "elements": [
                {
                    "type": "action",
                    "content": {
                        "text": "Plain important action.",
                        "spans": [
                            {"text": "Plain ", "styles": []},
                            {"text": "important", "styles": ["bold", "italic", "underline"]},
                            {"text": " action.", "styles": []},
                        ],
                        "notes": [{"text": "Editor <note>", "offset": 6}],
                    },
                }
            ]
        }
        rendered = render_ast_body(document)
        self.assertIn("<strong><em><u>important</u></em></strong>", rendered)
        self.assertIn("[Editor &lt;note&gt;]", rendered)

    def test_cli_generates_ast_and_validation(self):
        if not DEFAULT_CLI.is_file() or not DEFAULT_ADAPTER.is_file():
            self.skipTest("Local parser toolchain is not built")
        source = DEFAULT_CLI.parent.parent / "torture" / "title-colon-value.fountain"
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory) / "example.html"
            document, report = generate_ast(source, target)
            self.assertEqual(document["astVersion"], "1.0")
            self.assertTrue(report["valid"])
            self.assertTrue(target.with_suffix(".ast.json").is_file())
            self.assertTrue(target.with_suffix(".validation.json").is_file())
            self.assertEqual(len(json.loads(target.with_suffix(".validation.json").read_text())["source"]["sha256"]), 64)


if __name__ == "__main__":
    unittest.main()
