# verify-gates

An Astro template where every pull request has to pass three verification gates before it can merge:

| Gate | Tool | Fails when |
| --- | --- | --- |
| **Visual diffs** | Playwright `toHaveScreenshot` | A full-page screenshot at **mobile (375px), tablet (768px) or desktop (1440px)** drifts from its baseline, or the page scrolls sideways |
| **Accessibility** | axe-core via `@axe-core/playwright` | Any WCAG 2.0/2.1/2.2 **A or AA** violation, including text contrast below **4.5:1** |
| **Performance** | Lighthouse CI | A category score, Core Web Vital or resource budget is over its limit |

Plus a fast fourth check that needs no browser: every design-token colour pairing is tested against its WCAG contrast minimum before anything is built.

The demo page passes all of them, and the repo shows each gate failing when it should.

![Demo page, desktop](docs/page-desktop.png)

## Why

"It looked fine on my screen" is not a test. Layout regressions at one breakpoint, a grey that's 4.4:1 instead of 4.5:1, a 200 KB script added for one widget: each is easy to miss in review and cheap to catch in CI. This template makes those checks part of the definition of done, with numbers in config rather than in someone's head.

## Results on the demo page

Local run, Windows 11, Node 24, December 2026:

| Check | Result |
| --- | --- |
| Token contrast | 10/10 pairs pass (lowest 5.70:1, needs 4.5:1) |
| Unit tests (contrast maths) | 5/5 |
| Visual diffs | 3/3 breakpoints match baseline, no horizontal overflow |
| axe-core WCAG A/AA | 0 violations at all 3 breakpoints, `color-contrast` evaluated |
| Lighthouse (desktop preset, median of 3) | Performance 100, Accessibility 100, Best Practices 100, SEO 100 |
| Core Web Vitals (lab) | LCP 0.2 s, CLS 0, TBT 0 ms |
| Page weight | 4 KiB transferred, 0 KB JavaScript |

![Playwright report: 15 passed](docs/playwright-report.png)

## The gates catch real regressions

Each gate was checked against a deliberate break (then reverted):

- **Visual:** adding `margin-top: 6px` to the cards failed the visual gate (mobile: 51,184 pixels differ, about 5% of the page, against a 0.2% tolerance).
- **Performance:** adding one external script failed Lighthouse CI on the 0 KB JavaScript budget (`resource-summary.script.size`: expected ≤ 0, found 422).
- **Accessibility:** this one runs on every build. `a11y gate self-test` injects a 3:1 grey into the lead paragraph and asserts axe reports `color-contrast`, so the gate can't quietly pass by checking nothing.
- **Tokens:** `checkPairs` fails `#777777` on white (4.48:1) rather than rounding it up to 4.5.

## Quick start

Requires Node 22.12+.

```bash
npm ci
npx playwright install chromium
npm run verify        # unit tests, token contrast, build, visual, a11y, Lighthouse
```

Or one gate at a time:

```bash
npm run gate:contrast     # no browser, < 1 s
npm run build
npm run gate:visual       # Playwright, 3 viewports
npm run gate:a11y         # axe-core, 3 viewports
npm run gate:lighthouse   # Lighthouse CI against dist/
```

After an intentional visual change: `npm run update-baselines`, then review and commit the new screenshots.

## CI

[`.github/workflows/verify.yml`](.github/workflows/verify.yml) runs on every pull request and push to `main`:

```
unit-and-contrast ─┐
build ─────────────┼─> visual  (uploads diff images on failure)
                   ├─> a11y    (uploads the Playwright report on failure)
                   └─> lighthouse (always uploads the reports)
```

**Baselines are per platform.** Fonts render differently on Windows, macOS and Linux, so screenshots live under `tests/__screenshots__/<platform>/<viewport>/`. This repo ships the Windows baselines from local runs. On the first push to `main`, the visual job records the Linux baselines and commits them (`[skip ci]`); from then on every run compares against them. A pull request with no Linux baselines fails rather than passing silently.

[`update-baselines.yml`](.github/workflows/update-baselines.yml) is a manual workflow for intentional visual changes: it re-records the Linux screenshots and opens a pull request so the new images get reviewed.

## Budgets

Set in [`lighthouserc.cjs`](lighthouserc.cjs):

| Metric | Budget |
| --- | --- |
| Performance | ≥ 0.95 |
| Accessibility | 1.00 |
| Best practices, SEO | ≥ 0.95 |
| Largest Contentful Paint | < 2,000 ms |
| Cumulative Layout Shift | < 0.05 |
| Total Blocking Time | < 150 ms |
| Total transfer size | < 100 KB |
| Script transfer size | 0 KB |
| Third-party requests | 0 |

The script budget is 0 because the page ships no JavaScript. Raise it on purpose when you add an island.

## Using it for your own site

1. Replace `src/pages/index.astro` and the tokens in `src/styles/tokens.css`.
2. List the colour pairings you use in `contrast-pairs.json`.
3. Add routes to the `pages` arrays in `tests/visual.spec.ts` and `tests/a11y.spec.ts`, and to `collect.url` in `lighthouserc.cjs`.
4. `npm run build && npm run update-baselines`, review the screenshots, commit.

## Stack

Astro 7 · TypeScript · Playwright 1.65 · axe-core 4.14 (`@axe-core/playwright`) · Lighthouse CI 0.16 · Vitest · GitHub Actions

## Project layout

```
src/pages/index.astro       demo page (no client JS)
src/styles/tokens.css       colour and spacing tokens
contrast-pairs.json         token pairings and their WCAG minimums
scripts/contrast.ts         WCAG luminance / contrast maths
tests/visual.spec.ts        visual gate
tests/a11y.spec.ts          accessibility gate + self-test
tests/contrast.test.ts      unit tests (Vitest)
tests/__screenshots__/      baselines, per platform and viewport
lighthouserc.cjs            Lighthouse CI collection, assertions, budgets
.github/workflows/          verify + update-baselines
```

## License

[MIT](LICENSE)
