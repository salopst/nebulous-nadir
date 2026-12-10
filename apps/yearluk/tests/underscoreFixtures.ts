// Shared by `tests/underscore.spec.ts` (build) and
// `tests-dev/underscore.spec.ts` (astro dev). Each hidden fixture leaves
// `draft` unset or false; only its `_`-prefixed path keeps it out.
export const HIDDEN = [
  // `posts/_template/2000-01-01-template.md`
  { title: "Hidden underscore template", url: "/template/" },
  { title: "Hidden underscore template", url: "/_template/template/" },
  // `posts/notes/_wip/2000-01-01-hidden-nested.md` (the old URL dropped `_` folders)
  { title: "Hidden underscore nested", url: "/notes/hidden-nested/" },
  {
    title: "Hidden underscore nested",
    url: "/notes/_wip/hidden-nested/",
  },
  // `posts/_fixtures/2000-01-01-hidden-file.md`
  { title: "Hidden underscore file", url: "/hidden-file/" },
  { title: "Hidden underscore file", url: "/_fixtures/hidden-file/" },
];
export const HIDDEN_TITLES = [...new Set(HIDDEN.map(h => h.title))];
/** Only the hidden fixtures carry this tag. */
export const HIDDEN_TAG = "underscore-hidden";
/** A real tag listing where hidden fixture titles must not appear. */
export const SHARED_TAG = "latin";
/** `Use a published post as a control, not a synthetic article. */
export const CONTROL = {
  title: "Strong's Latin Notes",
  url: "/strongs-latin-notes/",
  search: "Lexham",
};
/** Pages that list posts. */
export const LISTS = ["/", "/posts/", "/archives/", `/tags/${SHARED_TAG}/`];
