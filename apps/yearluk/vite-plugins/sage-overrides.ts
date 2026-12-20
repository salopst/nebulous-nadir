// apps/yearluk/vite-plugins/sage-overrides.ts
// 2026-11-28T09:36:04ZS
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

const overrides = [
  {
    match: /astro-sage\/src\/components\/Header\.astro$/,
    to: fileURLToPath(
      new URL("../src/overrides/Header.astro", import.meta.url)
    ),
  },
  {
    match: /astro-sage\/src\/components\/Card\.astro$/,
    to: fileURLToPath(new URL("../src/overrides/Card.astro", import.meta.url)),
  },
  {
    match: /astro-sage\/src\/routes\/index\.astro$/,
    to: fileURLToPath(
      new URL("../src/overrides/Index.astro", import.meta.url)
    ),
  },
];

export default function sageOverrides(): Plugin {
  return {
    name: "sage-overrides",
    enforce: "pre",
    async resolveId(source, importer, options) {
      if (!source.endsWith(".astro")) return null;
      // const r = await this.resolve(source, importer, { ...options, skipSelf: true } as typeof options);
      const r = await this.resolve(source, importer, {
        ...options,
        skipSelf: true,
      });
      if (!r) return null;
      const id = r.id.replace(/\\/g, "/");
      return overrides.find(o => o.match.test(id))?.to ?? null;
    },
  };
}
