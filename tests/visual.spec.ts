import { expect, test } from "@playwright/test";

// Pages under the visual gate. Add a route here and run `npm run update-baselines` once.
const pages = [{ path: "/", name: "home" }];

for (const { path, name } of pages) {
  test(`visual: ${name} matches its baseline`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
  });
}

test("visual: no horizontal overflow at this breakpoint", async ({ page }) => {
  await page.goto("/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, "page is wider than the viewport").toBeLessThanOrEqual(0);
});
