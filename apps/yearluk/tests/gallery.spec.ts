import { expect, test } from "@playwright/test";

test("Markdown images emit responsive srcset and open the native lightbox with hidden EXIF", async ({
  page,
}) => {
  await page.goto("/visiting-the-uss-hornet-june-july-2011/");

  const firstImg = page.locator("#article img").first();
  await expect(firstImg).toBeVisible();

  // Layer 1: Astro 7 constrained layout generates responsive srcset & sizes.
  const srcset = await firstImg.getAttribute("srcset");
  expect(srcset).toBeTruthy();
  expect(srcset).toContain("w");

  // Build-time EXIF attached without GPS.
  const exifRaw = await firstImg.getAttribute("data-exif");
  expect(exifRaw).toBeTruthy();
  expect(exifRaw).toContain("Canon PowerShot SX100 IS");
  expect(exifRaw?.toLowerCase()).not.toContain("gps");

  // Layer 2: Clicking opens native <dialog> lightbox; EXIF starts hidden.
  await firstImg.click();
  const dialog = page.locator("dialog.photo-lightbox");
  await expect(dialog).toBeVisible();

  const exifPanel = dialog.locator(".plb-exif");
  await expect(exifPanel).toBeHidden();

  const infoBtn = dialog.locator('button[data-act="info"]');
  await expect(infoBtn).toBeVisible();
  await expect(infoBtn).toHaveAttribute("aria-expanded", "false");

  // Clicking Info reveals EXIF metadata.
  await infoBtn.click();
  await expect(exifPanel).toBeVisible();
  await expect(infoBtn).toHaveAttribute("aria-expanded", "true");
  await expect(exifPanel).toContainText("Canon PowerShot SX100 IS");

  // Keyboard navigation moves to the next photo in the post.
  const counter = dialog.locator(".plb-counter");
  await expect(counter).toHaveText("1 / 9");
  await dialog.press("ArrowRight");
  await expect(counter).toHaveText("2 / 9");

  // Escape closes and resets EXIF drawer to hidden on next open.
  await dialog.press("Escape");
  await expect(dialog).toBeHidden();

  await firstImg.click();
  await expect(dialog).toBeVisible();
  await expect(exifPanel).toBeHidden();
});

test("Standalone /gallery/ index and album pages render justified grids and lightbox", async ({
  page,
}) => {
  await page.goto("/gallery/");
  await expect(page.getByRole("heading", { name: "Gallery" })).toBeVisible();

  const albumLink = page.getByRole("link", {
    name: /Visiting the USS Hornet/i,
  });
  await expect(albumLink).toBeVisible();
  await albumLink.click();

  await expect(page).toHaveURL(/\/gallery\/uss-hornet-2011\/$/);
  const items = page.locator(".photo-grid > .pg-item");
  await expect(items).toHaveCount(14);

  // Clicking first tile opens lightbox showing 1 / 14 and toggleable EXIF.
  await items.first().locator("a").click();
  const dialog = page.locator("dialog.photo-lightbox");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".plb-counter")).toHaveText("1 / 14");
  await expect(dialog.locator(".plb-exif")).toBeHidden();

  // Keyboard shortcut `i` toggles EXIF panel.
  await dialog.press("i");
  await expect(dialog.locator(".plb-exif")).toBeVisible();
  await expect(dialog.locator(".plb-exif")).toContainText("Canon PowerShot");

  // Revived SR-71 gallery route works (linked from SR-71 post).
  await page.goto("/gallery/sr-71-blackbird-model/");
  await expect(page.locator(".photo-grid > .pg-item")).toHaveCount(19);
});

test("Panning a zoomed photo keeps the lightbox open and preserves zoom state", async ({
  page,
}) => {
  await page.goto("/gallery/uss-hornet-2011/");
  await page.locator(".photo-grid > .pg-item a").first().click();

  const dialog = page.locator("dialog.photo-lightbox");
  await expect(dialog).toBeVisible();

  const zoomIn = dialog.locator('button[data-act="zoom-in"]');
  const zoomBtn = dialog.locator('button[data-act="zoom"]');
  const media = dialog.locator(".plb-media");
  const img = dialog.locator(".plb-img");
  const stage = dialog.locator(".plb-stage");

  // Native HTML5 image drag must be disabled so Firefox doesn't hijack panning.
  await expect(img).toHaveAttribute("draggable", "false");

  // Zoom all the way to 500% max zoom and verify grab cursor/zoom state.
  for (let i = 0; i < 6; i++) await zoomIn.click();
  await expect(zoomBtn).toHaveText("500%");
  await expect(stage).toHaveAttribute("data-zoomed", "");

  const beforeTransform = await media.evaluate(el => el.style.transform);

  // Drag with mouse across the image to pan to another part of the photo.
  const box = (await stage.boundingBox())!;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx - 120, cy - 80, { steps: 6 });
  await page.mouse.up();

  // Lightbox stays open, zoom level stays 500%, and image panned.
  await expect(dialog).toBeVisible();
  await expect(zoomBtn).toHaveText("500%");
  const afterDragTransform = await media.evaluate(el => el.style.transform);
  expect(afterDragTransform).not.toBe(beforeTransform);
  expect(afterDragTransform).toContain("scale(5)");

  // Arrow keys also pan while zoomed without losing 500% zoom.
  await dialog.press("ArrowRight");
  await expect(zoomBtn).toHaveText("500%");
  const afterKeyTransform = await media.evaluate(el => el.style.transform);
  expect(afterKeyTransform).not.toBe(afterDragTransform);
  expect(afterKeyTransform).toContain("scale(5)");
});
