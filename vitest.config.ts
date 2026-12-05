import { defineConfig } from "vitest/config";

// Unit tests only; Playwright owns tests/*.spec.ts.
export default defineConfig({ test: { include: ["tests/**/*.test.ts"] } });
