import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// WCAG 2.0/2.1/2.2 level A and AA. `color-contrast` enforces 4.5:1 for normal text and 3:1 for large text.
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const scan = (page: Page) => new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

const pages = ["/"];

for (const path of pages) {
  test(`a11y: ${path} has no WCAG A/AA violations`, async ({ page }) => {
    await page.goto(path);
    const results = await scan(page);
    const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s) - ${v.help}`);
    expect(summary, summary.join("\n")).toEqual([]);
    // Make sure the contrast rule actually evaluated text, rather than passing vacuously.
    expect(results.passes.map((r) => r.id)).toContain("color-contrast");
  });
}

test("a11y: the first Tab stop is a visible skip link", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
});

// Self-test of the gate: a low-contrast override must be reported, or the check above means nothing.
test("a11y gate self-test: a 3:1 text colour is caught", async ({ page }) => {
  await page.goto("/");
  await page.addStyleTag({ content: ".lead { color: #949494 !important; }" }); // ~3.0:1 on white
  const results = await scan(page);
  const contrast = results.violations.find((v) => v.id === "color-contrast");
  expect(contrast, "axe should flag the low-contrast lead paragraph").toBeDefined();
  expect(contrast!.nodes.some((n) => n.target.join(" ").includes("lead"))).toBe(true);
});
