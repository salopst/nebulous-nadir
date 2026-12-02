import { getRelativeLocaleUrl } from "astro:i18n";
import { BLOG_PATH } from "@sage/content";
import { slugifyStr } from "./slugify";
import config from "@sage/config";

/** The parts of a post entry the URL helpers need. */
export type PostLike = {
  id: string;
  filePath?: string;
  data?: { canonicalURL?: string };
};

const DATE_PREFIX = /^\d{4}-\d{2}-\d{2}-/;

/**
 * A canonical URL is only a usable slug when it is a bare path segment.
 * Migrated content also carries values that are full URLs or prose titles.
 */
function bareCanonical(value: string | undefined): string | null {
  const v = value?.trim();
  if (!v || /[:/\\?#]/.test(v)) return null;
  return v;
}

function fileSegments(post: PostLike): string[] {
  const parts =
    post.filePath?.replace(BLOG_PATH, "").split("/").filter(Boolean) ?? [];
  // A folder post (`my-post/index.md`) is named by its folder.
  return /^index\.mdx?$/.test(parts.at(-1) ?? "")
    ? parts.slice(0, -2)
    : parts.slice(0, -1);
}

function ownSlug(post: PostLike): string {
  const id = post.id.split("/").at(-1) ?? post.id;
  const canonical = bareCanonical(post.data?.canonicalURL);
  return slugifyStr(canonical ?? id.replace(DATE_PREFIX, ""));
}

/** Path used in routes and links, without a leading slash. */
export function getPostSlugPath(post: PostLike): string {
  const canonical = bareCanonical(post.data?.canonicalURL);
  const dirs = canonical ? [] : fileSegments(post).map(slugifyStr);
  return [...dirs, ownSlug(post)].join("/");
}

/** Slug for a `[...slug]` route param. */
export function getPostSlug(post: PostLike): string {
  return getPostSlugPath(post);
}

function joinPostPath(path: string): string {
  const base = config.posts.basePath.replace(/^\/+|\/+$/g, "");
  return base ? `${base}/${path}` : path;
}

/**
 * Fully navigable URL for use in `<a href>` and RSS links, honouring the
 * configured locale and post base path. e.g. `/posts/my-post` or `/my-post`.
 */
export function getPostUrl(
  post: PostLike,
  locale: string | undefined = config.site.lang
): string {
  return getRelativeLocaleUrl(locale, joinPostPath(getPostSlugPath(post)));
}

/** Same as `getPostUrl`, when only the slug is on hand (adjacent navigation). */
export function getPostUrlFromSlug(
  slug: string,
  locale: string | undefined = config.site.lang
): string {
  return getRelativeLocaleUrl(locale, joinPostPath(slug));
}
