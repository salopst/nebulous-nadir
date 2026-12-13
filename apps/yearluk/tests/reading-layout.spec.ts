import { expect, test } from "@playwright/test";

const post = "/strongs-latin-notes/";

test("PaperSage keeps the word and definition stacked", async ({ page }) => {
  await page.goto(post);
  const headword = page.locator(".site-word .word");
  const gloss = page.locator(".site-word .gloss");
  await expect(headword).toBeVisible();
  await expect(gloss).toBeVisible();
  const wordBox = (await headword.boundingBox())!;
  const glossBox = (await gloss.boundingBox())!;
  expect(glossBox.y).toBeGreaterThanOrEqual(wordBox.y + wordBox.height - 1);
});

test("the wide rail stays outside the framed article", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop");
  await page.goto(post);
  const rail = page.locator(".nav-rail");
  await expect(rail).toBeVisible();
  await expect(page.locator("summary.menu-toggle")).toBeHidden();
  const main = page.locator("#main-content");
  const article = page.locator("#article");
  const railBefore = (await rail.boundingBox())!;
  expect(railBefore.x).toBeGreaterThanOrEqual(
    (await main.boundingBox())!.x + (await main.boundingBox())!.width
  );
  expect((await article.boundingBox())!.width).toBeGreaterThanOrEqual(700);
  const frame = await page.locator("body").evaluate(body => ({
    border: getComputedStyle(body, "::before").borderTopWidth,
    page: getComputedStyle(body, "::before").backgroundColor,
    surround: getComputedStyle(body).backgroundColor,
  }));
  expect(frame.border).toBe("1px");
  expect(frame.page).not.toBe(frame.surround);

  const heading = article.getByRole("heading", { name: "Approach" });
  await heading.scrollIntoViewIfNeeded();
  const ruleWidth = () =>
    heading.evaluate(el =>
      parseFloat(getComputedStyle(el, "::after").inlineSize)
    );
  const initialWidth = await ruleWidth();
  await heading.hover();
  await expect.poll(ruleWidth).toBeGreaterThan(initialWidth + 30);
  expect(Math.abs((await rail.boundingBox())!.y - railBefore.y)).toBeLessThan(
    2
  );
  await page.setViewportSize({ width: 1240, height: 768 });
  await expect(rail).toBeVisible();
  const laptopMain = (await main.boundingBox())!;
  expect((await rail.boundingBox())!.x).toBeGreaterThanOrEqual(
    laptopMain.x + laptopMain.width
  );
});

test("on mobile the rail becomes a menu without widening the viewport", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile");
  await page.goto(post);
  await expect(page.locator(".nav-rail")).toBeHidden();
  const menu = page.locator("summary.menu-toggle");
  await expect(menu).toBeVisible();
  await expect(menu).toHaveAccessibleName("Open menu");
  await menu.press("Enter");
  await expect(
    page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "About" })
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(
    await page.evaluate(() => document.documentElement.clientWidth)
  );
});
