import { expect, test } from "@playwright/test";

for (const { language, path } of [
  { language: "poetry", path: "/posts/2018-09-11-of-apple-pyes/" },
  {
    language: "lyrics",
    path: "/posts/2021-09-21-little-river-band-listen-to-your-heart/",
  },
]) {
  test(`${language} fences use the local verse styles`, async ({ page }) => {
    await page.goto(path);
    const block = page
      .locator(`.expressive-code pre[data-language="${language}"]`)
      .first();

    await expect(block).toBeVisible();
    await expect(block).toHaveCSS("font-family", /SBL Greek/);
    await expect(block).toHaveCSS("font-style", "italic");
    await expect(block).toHaveCSS("white-space", "pre-wrap");
  });
}
