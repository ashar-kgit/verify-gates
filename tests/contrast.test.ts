import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkPairs, contrastRatio, parseHex, parseTokens } from "../scripts/contrast.ts";

describe("contrastRatio", () => {
  it("matches WCAG reference values", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#ffffff", "#ffffff")).toBeCloseTo(1, 5);
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2); // the classic "just fails" grey
    expect(contrastRatio("#767676", "#ffffff")).toBeCloseTo(4.54, 2); // and the one that passes
  });
  it("is symmetric and accepts 3-digit hex", () => {
    expect(contrastRatio("#fff", "#2348c4")).toBeCloseTo(contrastRatio("#2348c4", "#ffffff"), 10);
    expect(parseHex("#abc")).toEqual([170, 187, 204]);
  });
});

describe("checkPairs", () => {
  it("fails #777 on white at 4.5:1 without rounding it up", () => {
    const [r] = checkPairs({ "--fg": "#777777", "--bg": "#ffffff" }, [{ fg: "--fg", bg: "--bg", min: 4.5, use: "t" }]);
    expect(r!.pass).toBe(false);
  });
  it("throws on an unknown token so a typo can't skip a check", () => {
    expect(() => checkPairs({}, [{ fg: "--nope", bg: "--bg", min: 4.5, use: "t" }])).toThrow(/Unknown token/);
  });
  it("passes every pair declared for this project's tokens", () => {
    const tokens = parseTokens(readFileSync("src/styles/tokens.css", "utf8"));
    const { pairs } = JSON.parse(readFileSync("contrast-pairs.json", "utf8"));
    const failing = checkPairs(tokens, pairs).filter((r) => !r.pass);
    expect(failing).toEqual([]);
  });
});
