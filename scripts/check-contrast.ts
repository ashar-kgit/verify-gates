// Token-level contrast gate: fails fast (no browser) when a palette change breaks a pairing.
import { readFileSync } from "node:fs";
import { checkPairs, parseTokens } from "./contrast.ts";

const tokens = parseTokens(readFileSync("src/styles/tokens.css", "utf8"));
const { pairs } = JSON.parse(readFileSync("contrast-pairs.json", "utf8"));
const results = checkPairs(tokens, pairs);

for (const r of results) {
  const mark = r.pass ? "PASS" : "FAIL";
  console.log(`${mark}  ${r.ratio.toFixed(2).padStart(5)}:1  (min ${r.min}:1)  ${r.fg} on ${r.bg}  [${r.use}]`);
}
const failed = results.filter((r) => !r.pass);
if (failed.length) {
  console.error(`\n${failed.length} contrast pair(s) below the WCAG minimum.`);
  process.exit(1);
}
console.log(`\nAll ${results.length} token pairs meet their WCAG contrast minimum.`);
