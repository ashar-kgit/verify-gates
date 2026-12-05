/**
 * Lighthouse CI: runs Lighthouse against the static build (dist/) and fails on any
 * assertion below. Budgets mirror the table on the demo page.
 * Docs: https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md
 */
module.exports = {
  ci: {
    collect: {
      staticDistDir: "./dist",
      url: ["http://localhost/index.html"],
      numberOfRuns: 3, // assertions use the median run
      settings: {
        preset: "desktop",
        // Throttling is simulated, so results are comparable between a laptop and CI.
        chromeFlags: "--no-sandbox --headless=new",
      },
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.95 }],
        "categories:accessibility": ["error", { minScore: 1 }],
        "categories:best-practices": ["error", { minScore: 0.95 }],
        "categories:seo": ["error", { minScore: 0.95 }],

        "largest-contentful-paint": ["error", { maxNumericValue: 2000 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.05 }],
        "total-blocking-time": ["error", { maxNumericValue: 150 }],

        // Resource budgets (bytes, transfer size).
        "resource-summary:total:size": ["error", { maxNumericValue: 100 * 1024 }],
        "resource-summary:script:size": ["error", { maxNumericValue: 0 }],
        "resource-summary:third-party:count": ["error", { maxNumericValue: 0 }],
      },
    },
    upload: {
      // Keeps reports as build artifacts. Swap for "lhci" + a server, or "temporary-public-storage", if wanted.
      target: "filesystem",
      outputDir: "./.lighthouseci/reports",
    },
  },
};
