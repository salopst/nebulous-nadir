// apps/yearluk/sage.config.ts
// 2026-11-26T08:24:14

import { defineSageConfig } from "astro-sage";

export default defineSageConfig({
  site: {
    url: "https://yearl.uk",
    title: "yearl.uk",
    description: "Reanimation of ye olde blogge.",
    author: "Stephen Yearl",
    profile: "https://yearl.uk/about-stephen/",
    ogImage: "caravaggio-saint-jerome-writing.jpg",
    lang: "en",
    timezone: "UTC",
    dir: "ltr",
  },
  home: {
    title: "yearl.uk",
    intro: "Reanimation of ye olde blogge.",
  },
  // GitHub-backed comments; works on any static host. Needs the utterances
  // app installed on the repo: https://github.com/apps/utterances
  comments: {
    provider: "utterances",
    repo: "salopst/nebulous-nadir",
    label: "comments",
  },
  posts: {
    perPage: 8,
    perIndex: 6,
    scheduledPostMargin: 15 * 60 * 1000,
    // Serve posts at /<slug>/, matching the old yearl.us URLs.
    basePath: "",
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: true,
    showArchives: true,
    showBackButton: false,
    editPost: {
      enabled: true,
      url: "https://github.com/salopst/nebulous-nadir/edit/main/apps/yearluk/",
    },
    search: "pagefind",
  },
  socials: [
    { name: "mail", url: "mailto:stephen@yearl.us" },
    { name: "github", url: "https://github.com/salopst" },
    { name: "mastodon", url: "https://mastodon.social/@yearluk", rel: "me" },
    { name: "x", url: "https://x.com/salopst" },
    { name: "insta", url: "https://instagram.com/stephen.yearl/" },
    { name: "linkedIn", url: "https://linkedin.com/stephen.yearl/" },
  ],
  // shareLinks: defaults to X, LinkedIn, Bluesky, Reddit, Hacker News and email.
});
