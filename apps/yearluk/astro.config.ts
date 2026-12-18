// apps/yearluk/astro.config.ts
// 2026-11-28T11:22:43

import { defineConfig } from "astro/config";
import astroSage from "astro-sage";
import expressiveCode from "astro-expressive-code";
import sageConfig from "./sage.config";
import sageOverrides from "./vite-plugins/sage-overrides";
import localStyles from "./integrations/local-styles";

// A fully static site: `astro build` writes plain files to dist/ for any host.
export default defineConfig({
  site: sageConfig.site.url,
  image: {
    layout: "constrained",
    breakpoints: [480, 768, 1080, 1440, 1920],
  },
  integrations: [
    expressiveCode({
      shiki: {
        langAlias: {
          poetry: "txt",
          lyrics: "txt",
          flow: "txt",
          hugo: "go-template",
          mermaid: "txt",
          scripture: "txt",
        },
      },
    }),
    astroSage(sageConfig),
    localStyles(),
  ],
  vite: { plugins: [sageOverrides()] },
});
