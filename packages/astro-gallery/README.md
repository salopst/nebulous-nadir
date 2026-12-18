# `astro-gallery`

Zero-runtime-dependency justified photo grids, native `<dialog>` lightbox, and build-time EXIF metadata for Astro 7 sites in this monorepo (`apps/yearluk`, `apps/blackadder`, and `packages/astro-sage`).

## Features

- **Pure-CSS justified photo grid** (`PhotoGrid.astro` + `:::gallery` Sätteri directive): responsive aspect-ratio rows with zero layout JavaScript and zero CLS.
- **Native `<dialog>` lightbox** (`astro-gallery/lightbox`): click-to-zoom, prev/next carousel, keyboard (`←` / `→` / `+` / `-` / `0` / `i` / `Esc`), pinch & wheel zoom, touch swipe, and automatic light/dark theming via CSS custom properties.
- **Privacy-first build-time EXIF** (`astro-gallery/exif`): parses TIFF/EXIF via Sharp at build time (skipping GPS coordinates completely) and renders metadata in an **initially hidden** drawer toggled via the lightbox `Info` button or `i` key.

## Using in `apps/blackadder` (or any standalone Astro 7 app)

1. Add `"astro-gallery": "workspace:*"` to `apps/blackadder/package.json`.
2. Enable native responsive images in `astro.config.ts`:
   ```ts
   export default defineConfig({
     image: {
       layout: "constrained",
       breakpoints: [480, 768, 1080, 1440, 1920],
     },
   });
   ```
3. Import the theme-agnostic stylesheet in `BaseLayout.astro` (it automatically inherits `--bg`, `--bg-raised`, `--fg`, `--fg-muted`, `--border`, `--accent`, and `--font-ui` from `tokens.css`):
   ```astro
   import "astro-gallery/styles/gallery.css";
   ```
4. Render a justified photo grid anywhere:
   ```astro
   ---
   import PhotoGrid from "astro-gallery/components/PhotoGrid.astro";
   import { resolvePhotosFromGlob } from "astro-gallery/collections";

   const allImgs = import.meta.glob<{ default: ImageMetadata }>(
     "/src/assets/gallery/*.{png,jpg,jpeg,webp}",
     { eager: true }
   );
   const photos = resolvePhotosFromGlob(allImgs, [
     { file: "s01-castle.png", alt: "Edmund at the castle" },
   ]);
   ---
   <PhotoGrid items={photos} caption="Series I stills" />
   ```
5. To enable the lightbox on non-grid images (such as character portraits), call `initLightbox({ selector: ".character-portrait img" })` in a `<script>` tag.
