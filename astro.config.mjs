// @ts-check
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://example.com",
  // Inline all CSS: one request fewer, which keeps the Lighthouse budget comfortable.
  build: { inlineStylesheets: "always" },
});
