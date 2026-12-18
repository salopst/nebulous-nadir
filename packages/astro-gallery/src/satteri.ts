import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { HastPluginDefinition, MdastPluginDefinition } from "satteri";
import { readPhotoMeta, serializeExifAttr } from "./exif.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Node = any;

type GallerySize = "column" | "wide" | "full";

function parseSize(attrs: Record<string, string> | undefined): GallerySize {
  const raw = attrs?.size?.trim().toLowerCase();
  if (raw === "column" || raw === "full" || raw === "wide") return raw;
  return "wide";
}

function collectImages(nodes: Node[]): Node[] {
  const out: Node[] = [];
  for (const child of nodes ?? []) {
    if (!child) continue;
    if (child.type === "image") {
      out.push(child);
    } else if (Array.isArray(child.children)) {
      out.push(...collectImages(child.children));
    }
  }
  return out;
}

/**
 * Sätteri mdast plugin for inline Markdown photo grids:
 *
 *   :::gallery[Optional gallery caption]
 *   ![First photo](../images/a.jpg)
 *   ![Second photo](../images/b.jpg)
 *   :::
 *
 * Optional width: `:::gallery{size="column"}` or `:::gallery{size="full"}` (default `wide`).
 * Keeps native mdast `image` nodes intact so Astro's asset pipeline optimizes every photo.
 */
export const galleryDirectivePlugin: MdastPluginDefinition = {
  name: "astro-gallery-directive",
  containerDirective(node: Node, ctx: Node) {
    if (node.name !== "gallery") return;

    const children = [...(node.children ?? [])];
    let labelChildren: Node[] | undefined;
    if (children[0]?.data?.directiveLabel) {
      labelChildren = children.shift().children;
    }

    const images = collectImages(children);
    if (images.length === 0) return;

    const size = parseSize(node.attributes);
    const sizeClass = size === "column" ? [] : [`figure-${size}`];

    const items = images.map((img: Node) => ({
      type: "galleryItem",
      data: {
        hName: "figure",
        hProperties: {
          className: ["pg-item"],
          "data-photo-item": "",
        },
      },
      children: [img],
    }));

    const galleryChildren: Node[] = [
      {
        type: "galleryGrid",
        data: {
          hName: "div",
          hProperties: {
            className: ["photo-grid"],
            "data-photo-grid": "",
          },
        },
        children: items,
      },
    ];

    if (labelChildren && labelChildren.length > 0) {
      galleryChildren.push({
        type: "galleryCaption",
        data: {
          hName: "figcaption",
          hProperties: { className: ["pg-caption"] },
        },
        children: labelChildren,
      });
    }

    ctx.replaceNode(node, {
      type: "photoGallery",
      data: {
        hName: "figure",
        hProperties: {
          className: ["photo-gallery", ...sizeClass],
          "data-photo-gallery": "",
        },
      },
      children: galleryChildren,
    });
  },
};

function hasClass(node: Node, cls: string): boolean {
  const list = node?.properties?.className;
  if (Array.isArray(list)) return list.includes(cls);
  if (typeof list === "string") return list.split(/\s+/).includes(cls);
  return false;
}

/**
 * Sätteri hast plugin that runs BEFORE Astro's `image-marker` pass:
 * - Resolves local relative `img[src]` against `ctx.fileURL` at build time.
 * - Attaches safe camera EXIF metadata as `data-exif` (initially hidden in the lightbox).
 * - Sets `--w` and `--h` CSS custom properties on `<figure class="pg-item">` parents
 *   so pure-CSS justified rows render with zero JS and zero layout shift.
 */
export const photoMetadataPlugin: HastPluginDefinition = {
  name: "astro-gallery-metadata",
  element: {
    filter: ["img"],
    async visit(node: Node, ctx: Node) {
      const rawSrc = node.properties?.src;
      if (typeof rawSrc !== "string" || !rawSrc) return;
      if (/^(?:https?:|data:|\/)/i.test(rawSrc)) return;
      if (!ctx.fileURL) return;

      let filePath: string;
      try {
        const docPath = fileURLToPath(ctx.fileURL);
        filePath = resolve(dirname(docPath), decodeURI(rawSrc));
      } catch {
        return;
      }
      if (!existsSync(filePath)) return;

      const meta = await readPhotoMeta(filePath);
      if (!meta) return;

      const exifAttr = serializeExifAttr(meta.exif);
      if (exifAttr) {
        // Kebab-case is critical: Astro's content runtime forwards keys verbatim onto <img>.
        ctx.setProperty(node, "data-exif", exifAttr);
      }

      const parent = ctx.parent(node);
      if (
        parent &&
        parent.tagName === "figure" &&
        hasClass(parent, "pg-item")
      ) {
        if (meta.width && meta.height) {
          const existing =
            typeof parent.properties?.style === "string"
              ? parent.properties.style
              : "";
          const vars = `--w: ${meta.width}; --h: ${meta.height};`;
          ctx.setProperty(
            parent,
            "style",
            existing ? `${existing}; ${vars}` : vars
          );
        }
      }
    },
  },
};
