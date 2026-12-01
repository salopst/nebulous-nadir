import type { AstroIntegration } from "astro";
import { fileURLToPath } from "node:url";

const entry = fileURLToPath(
  new URL("../src/styles/local/index.css", import.meta.url),
);

/**
 * Inject Yearluk's app-owned stylesheet into every rendered page.
 * Keep visual customizations under src/styles/local and font assets under
 * public/fonts; this integration does not rewrite AstroSage package files.
 */
export default function localStyles(): AstroIntegration {
  return {
    name: "yearluk-local-styles",
    hooks: {
      "astro:config:setup": ({ injectScript }) => {
        injectScript("page-ssr", `import ${JSON.stringify(entry)};`);
      },
    },
  };
}
