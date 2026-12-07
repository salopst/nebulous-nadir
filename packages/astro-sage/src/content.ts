// packages/astro-sage/src/contents.ts
// 2026-11-27T15:55:13
import { defineCollection } from "astro:content";
import { z } from "astro/zod";

import { contentGlob } from "./contentGlob";
import { BLOG_PATH } from "./paths";

export { BLOG_PATH };

/**
 * Content collections AstroSage's routes read from. Re-export from your
 * site's `src/content.config.ts`:
 *
 * ```ts
 * import { defineSageCollections } from "astro-sage/content";
 * export const collections = defineSageCollections({ author: "Ada" });
 * ```
 */
export function defineSageCollections({ author }: { author: string }) {
  const posts = defineCollection({
    loader: contentGlob(`./${BLOG_PATH}`),
    schema: () =>
      z.object({
        title: z.string(),
        author: z.string().default(author),
        pubDatetime: z.date(), // replaces date
        modDatetime: z.date().optional().nullable(), // replaces updated
        featured: z.boolean().optional(),
        draft: z.boolean().optional(),
        origin: z
          .enum([
            "posterous",
            "blogger",
            "wordpress",
            "hugo",
            "astro",
            "scratch",
          ])
          .default("astro")
          .optional(),
        canonicalURL: z.string().optional(), // replaces hugoSlug
        tags: z.array(z.string()).default(["others"]),
        /** Groups posts into an ordered series (ordered by pubDatetime). */
        series: z.string().optional(),
        ogImage: z
          .union([z.string(), z.record(z.string(), z.any())])
          .optional(),
        // inline post image
        image: z
          .object({
            src: z.string().min(1),
            alt: z.string().min(1).trim(),
          })
          .strict()
          .optional(),
        description: z.string().optional(),
        hideEditPost: z.boolean().optional(),
        timezone: z.string().optional(),
        forLLMs: z.string().optional(),
        /** Show the table of contents rail. */
        toc: z.boolean().default(true),
        /** Load KaTeX styles. Set false on posts without math. */
        math: z.boolean().default(true),
        /** Show the "Cite this post" block (when citations are enabled). */
        cite: z.boolean().default(true),
        /** Show comments (when a comments provider is configured). */
        comments: z.boolean().default(true),
      }),
  });

  const pages = defineCollection({
    loader: contentGlob("./src/content/pages"),
    schema: z.object({
      title: z.string(),
      description: z.string().optional(),
      ogImage: z.string().optional(),
      canonicalURL: z.string().optional(),
    }),
  });

  return { posts, pages };
}
