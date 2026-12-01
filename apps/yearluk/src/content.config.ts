// apps/yearluk/src/content.config.ts
// 2026-11-27T16:14:55

//import { defineSageCollections } from "astro-sage/content";
import { defineSageCollections } from "./lib/yearluk-content";
import config from "../sage.config";

export const collections = defineSageCollections({
  author: config.site.author,
});




