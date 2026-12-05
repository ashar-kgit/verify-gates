/** WCAG 2.x relative luminance and contrast ratio (https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio). */

export function parseHex(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) throw new Error(`Not a hex colour: ${hex}`);
  const h = m[1]!.length === 3 ? [...m[1]!].map((c) => c + c).join("") : m[1]!;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(fg: string, bg: string): number {
  const [l1, l2] = [relativeLuminance(fg), relativeLuminance(bg)].sort((a, b) => b - a) as [number, number];
  return (l1 + 0.05) / (l2 + 0.05);
}

/** Read `--name: #hex;` custom properties from a CSS file. */
export function parseTokens(css: string): Record<string, string> {
  const tokens: Record<string, string> = {};
  for (const m of css.matchAll(/(--[\w-]+)\s*:\s*(#[0-9a-f]{3,6})\b/gi)) tokens[m[1]!] = m[2]!;
  return tokens;
}

export interface PairResult {
  fg: string;
  bg: string;
  use: string;
  min: number;
  ratio: number;
  pass: boolean;
}

export function checkPairs(
  tokens: Record<string, string>,
  pairs: { fg: string; bg: string; min: number; use: string }[],
): PairResult[] {
  return pairs.map((p) => {
    const fg = tokens[p.fg];
    const bg = tokens[p.bg];
    if (!fg || !bg) throw new Error(`Unknown token in pair ${p.fg} / ${p.bg}`);
    const ratio = contrastRatio(fg, bg);
    // Compare at two decimals, the precision WCAG tools report, so 4.499 doesn't round up to a pass.
    return { ...p, ratio, pass: Math.floor(ratio * 100) / 100 >= p.min };
  });
}
