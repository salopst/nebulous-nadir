# Editorial notes

- Finished dictionary: TEI P5. Wordhoard is the reading view.
- Single-source TEI ODD: `data/tei/wordhoard.odd.xml` follows the *define → generate → render* pattern (*The Code4Lib Journal*, Issue 62, 2026) — compiled by `tools/compile_odd.py` into schema validation rules (`validate_tei.py`), Processing Model metadata (`dist/odd-pm.json`), and the live Encoding Guide (`dist/encoding-guide.html`).
- Salop stays separate. Source: Jackson (1879). Uncertain readings carry
  certainty flags and editorial notes in the TEI.
- Open checks before any finished edition: `huz-buz` headword and the
  reconstructed ending of `ill-contrived` need the printed page image.
