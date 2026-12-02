// apps/yearluk/ec.config.mjs
// 2026-11-28T10:33:05Z

//custom MD code fences; Expressive Code auto-loads it.

import { defineEcConfig } from "astro-expressive-code";

export default defineEcConfig({
  shiki: {
    langAlias: {
      poetry: "txt",
      lyrics: "txt",
      flow: "txt",
      hugo: "txt",
      mermaid: "txt",
      scripture: "txt",
      fountain: "txt",
      devanagari: "txt",
      "pseudo-code": "txt",
    },
    langs: [
      { name: "config", scopeName: "text.config", patterns: [] },
      { name: "devangari", scopeName: "text.devangari", patterns: [] },
      { name: "example", scopeName: "text.example", patterns: [] },
      { name: "flow", scopeName: "text.flow", patterns: [] },
      { name: "greek", scopeName: "text.greek", patterns: [] },
      { name: "hebrew", scopeName: "text.hebrew", patterns: [] },
      { name: "koine", scopeName: "text.koine", patterns: [] },
      { name: "lyrics", scopeName: "text.lyrics", patterns: [] },
      { name: "mermaid", scopeName: "text.mermaid", patterns: [] },
      { name: "poetry", scopeName: "text.poetry", patterns: [] },
      { name: "scripture", scopeName: "text.scripture", patterns: [] },
      { name: "TOML", scopeName: "text.TOML", patterns: [] },
      { name: "YAML", scopeName: "text.YAML", patterns: [] },
    ],
  },
});
