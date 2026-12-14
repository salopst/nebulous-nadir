import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

// The trainer at /vocab/ runs entirely client-side over
// src/data/mounce-cards.json; progress lives in localStorage.
const cards = JSON.parse(
  await readFile(
    join(import.meta.dirname, "..", "src/data/mounce-cards.json"),
    "utf8"
  )
) as { lexeme: string; gloss_en: string }[];
const glossByLexeme = new Map(cards.map(c => [c.lexeme, c.gloss_en]));

async function clickOptionWithText(
  page: import("@playwright/test").Page,
  text: string
) {
  const options = page.locator(".vocab-option");
  for (let i = 0; i < (await options.count()); i++) {
    const label = (await options.nth(i).textContent())
      ?.replace(/^\d/, "")
      .trim();
    if (label === text) {
      await options.nth(i).click();
      return;
    }
  }
  throw new Error(`No option with text: ${text}`);
}

test("quiz: answering correctly is recorded and persists", async ({ page }) => {
  await page.goto("/vocab/");
  await expect(
    page.getByRole("heading", { name: "Greek vocab" })
  ).toBeVisible();
  await expect(page.locator('[data-stat="known"]')).toHaveText("0");

  await page.selectOption("#quiz-block", "1-100");
  await page.selectOption("#quiz-count", "10");
  await page.click("#quiz-start");

  await expect(page.locator("#quiz-session")).toBeVisible();
  await expect(page.locator(".vocab-option")).toHaveCount(4);

  // The question leads; the stats bar sits underneath it.
  const promptBox = await page.locator("#quiz-prompt").boundingBox();
  const statsBox = await page.locator(".vocab-stats").boundingBox();
  expect(promptBox).toBeTruthy();
  expect(statsBox).toBeTruthy();
  expect(promptBox!.y).toBeLessThan(statsBox!.y);

  // Options are full-size and visibly respond to hover.
  const fontSize = await page
    .locator(".vocab-option")
    .first()
    .evaluate(el => parseFloat(getComputedStyle(el).fontSize));
  expect(fontSize).toBeGreaterThanOrEqual(17);
  const transformBefore = await page
    .locator(".vocab-option")
    .first()
    .evaluate(el => getComputedStyle(el).transform);
  await page.locator(".vocab-option").first().hover();
  const transformAfter = await page
    .locator(".vocab-option")
    .first()
    .evaluate(el => getComputedStyle(el).transform);
  expect(transformAfter).not.toBe(transformBefore);

  const prompt = (await page.locator("#quiz-prompt").textContent())?.trim();
  const gloss = prompt ? glossByLexeme.get(prompt) : undefined;
  expect(gloss, `prompt is a known lexeme: ${prompt}`).toBeTruthy();

  await clickOptionWithText(page, gloss!);
  await expect(page.locator("#quiz-feedback")).toContainText("Correct.");
  await expect(page.locator("#quiz-score")).toHaveText("Score 1");

  const stored = await page.evaluate(() => {
    const raw = localStorage.getItem("yearluk-vocab-progress-v1");
    return raw ? JSON.parse(raw) : null;
  });
  const entries = Object.values(stored.cards ?? {}) as {
    box: number;
    correct: number;
  }[];
  expect(entries).toHaveLength(1);
  expect(entries[0]).toMatchObject({ box: 1, correct: 1 });

  await page.click("#quiz-next");
  await expect(page.locator("#quiz-progress")).toHaveText("Question 2 of 10");
  const nextPrompt = (await page.locator("#quiz-prompt").textContent())?.trim();
  expect(nextPrompt).not.toBe(prompt);

  // The same answer can be given from the keyboard (1-4), and Enter
  // advances exactly one question (not two).
  const correctGloss = nextPrompt ? glossByLexeme.get(nextPrompt) : undefined;
  const optionTexts = await page
    .locator(".vocab-option")
    .allTextContents()
    .then(texts => texts.map(t => t.replace(/^\d/, "").trim()));
  const correctIndex = optionTexts.indexOf(correctGloss ?? "");
  expect(
    correctIndex,
    "correct answer is among the options"
  ).toBeGreaterThanOrEqual(0);
  await page.keyboard.press(String(correctIndex + 1));
  await expect(page.locator("#quiz-feedback")).toContainText("Correct.");
  await expect(page.locator("#quiz-score")).toHaveText("Score 2");
  await page.keyboard.press("Enter");
  await expect(page.locator("#quiz-progress")).toHaveText("Question 3 of 10");

  await page.reload();
  await expect(page.locator('[data-stat="answers"]')).toHaveText("2");
  await expect(page.locator('[data-stat="accuracy"]')).toHaveText("100%");
  await expect(page.locator('[data-stat="learning"]')).toHaveText("2");
});

test("flashcards: know-it promotes the card into learning", async ({
  page,
}) => {
  await page.goto("/vocab/");
  await page.click("#tab-flash");
  await page.click("#flash-start");

  await expect(page.locator("#flash-session")).toBeVisible();
  const lexeme = (await page.locator("#flash-lexeme").textContent())?.trim();
  expect(lexeme ? glossByLexeme.get(lexeme) : undefined).toBeTruthy();

  // Clicking the card flips it to reveal the gloss.
  await page.click("#flash-card");
  await expect(page.locator("#flash-inner")).toHaveClass(/is-flipped/);
  await expect(page.locator("#flash-gloss")).toHaveText(
    glossByLexeme.get(lexeme!)!
  );

  await page.click("#flash-know");
  await expect(page.locator("#flash-progress")).toHaveText(/Card 2 of/);
  await expect(page.locator('[data-stat="answers"]')).toHaveText("1");
  await expect(page.locator('[data-stat="learning"]')).toHaveText("1");
});

test("browse: search finds a word and status filters apply", async ({
  page,
}) => {
  await page.goto("/vocab/");
  await page.click("#tab-browse");
  await page.fill("#browse-search", "ἄγγελος");
  await expect(page.locator("#browse-rows")).toContainText("angel, messenger");
  await expect(page.locator("#browse-count")).toContainText(
    "Showing 1 of 1000"
  );

  await page.selectOption("#browse-status", "known");
  await expect(page.locator("#browse-count")).toContainText(
    "Showing 0 of 1000"
  );
});
