// apps/demo/astro.config.ts
// 2026-11-26T11:33:14

import { defineConfig } from "astro/config";
import astroSage from "astro-sage";
import sageConfig from "./sage.config";
import sageOverrides from "./vite-plugins/sage-overrides";
// A fully static site: `astro build` writes plain files to dist/ for any host.
export default defineConfig({
  site: sageConfig.site.url,
  integrations: [astroSage(sageConfig)],
  vite: { plugins: [sageOverrides()] },
});
