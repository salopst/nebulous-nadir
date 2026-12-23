import { expect, type Page } from "@playwright/test";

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
export const LISTS = [
  { path: "/", heading: "Recent Posts" },
  { path: "/posts/", heading: "Posts" },
  { path: "/archives/", heading: "Archive" },
];

/** Check the same publication boundaries in production and dev. */
export async function checkListings(page: Page) {
  async function checkList(path: string, heading: string) {
    const response = await page.goto(path);
    expect(response?.ok(), path).toBe(true);
    const main = page.locator("main");
    await expect(
      main.getByRole("heading", { name: heading, exact: true })
    ).toBeVisible();
    await expect(main.locator(".post-card").first()).toBeVisible();
    for (const title of HIDDEN_TITLES)
      await expect(main).not.toContainText(title);
    return main;
  }

  // Recent and paginated lists change as new posts are published.
  for (const { path, heading } of LISTS) {
    const main = await checkList(path, heading);
    if (path === "/archives/") await expect(main).toContainText(CONTROL.title);
  }

  // Follow shared-tag pagination, rather than pinning the control to page one.
  let path = `/tags/${SHARED_TAG}/`;
  const visited = new Set<string>();
  let foundControl = false;
  while (path) {
    expect(visited.has(path), "tag pagination must advance").toBe(false);
    visited.add(path);
    const main = await checkList(path, "Tag: Latin");
    if (
      await main
        .getByRole("heading", { name: CONTROL.title, exact: true })
        .count()
    )
      foundControl = true;
    const next = page.getByRole("link", { name: "Go to next page" });
    path = (await next.count())
      ? ((await next.getAttribute("href")) ?? "")
      : "";
  }
  expect(foundControl).toBe(true);

  const response = await page.goto("/tags/");
  expect(response?.ok()).toBe(true);
  const main = page.locator("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Tags");
  await expect(main).not.toContainText(HIDDEN_TAG);
}
