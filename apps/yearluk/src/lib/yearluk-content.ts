// apps/yearluk/src/lib/yearluk-content.ts
// referenced by apps/yearluk/src/contents.ts
// 2026-11-27T17:19:26

import { defineCollection } from "astro:content";

// import { contentGlob } from "./contentGlob";
// import { BLOG_PATH } from "./paths";

import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { BLOG_PATH } from "astro-sage/content";

export { BLOG_PATH };

const contentGlob = (base: string) =>
  glob({ pattern: ["**/*.{md,mdx}", "!**/_*", "!**/_*/**"], base });

export const collections = defineSageCollections({ author: "Jerome" });
export function defineSageCollections({ author }: { author: string }) {
  const posts = defineCollection({
    loader: contentGlob(`./${BLOG_PATH}`),
    schema: ({ image: imageSchema }) =>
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
            src: imageSchema(),
            alt: z.string().trim().min(1),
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

  const galleries = defineCollection({
    loader: contentGlob("./src/content/galleries"),
    schema: z.object({
      title: z.string(),
      description: z.string().optional(),
      pubDatetime: z.date(),
      relatedPost: z.string().optional(),
      cover: z.string().optional(),
      draft: z.boolean().optional(),
      photos: z.array(
        z.object({
          file: z.string().min(1),
          alt: z.string().trim().min(1).optional(),
          caption: z.string().trim().min(1).optional(),
        })
      ),
    }),
  });

  return { posts, pages, galleries };
}
