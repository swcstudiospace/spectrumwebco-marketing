import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Tokens are read from the stylesheets so a palette edit that drops text below WCAG AA fails here,
// not in a visual audit.
const stylesheet = (file: string) => rootTokens(readFileSync(path.join(process.cwd(), "app", file), "utf8"));

function rootTokens(css: string): Record<string, string> {
  const block = /:root\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
  return Object.fromEntries([...block.matchAll(/(--[\w-]+)\s*:\s*(#[0-9a-f]{6})\s*;/gi)].map((m) => [m[1], m[2]]));
}

const tokens = { ...stylesheet("globals.css"), ...stylesheet("cyber.css") };

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg: string, bg: string): number {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

const token = (name: string): string => {
  const value = tokens[name];
  if (!value) throw new Error(`${name} is not a hex custom property on :root`);
  return value;
};

const AA_TEXT = 4.5;
const LIGHT_SURFACES = ["--white", "--lilac-50", "--lilac-100"];
const DARK_SURFACE = "--night";

describe("text tokens meet WCAG AA", () => {
  const lightText = ["--ink", "--ink-soft", "--muted", "--violet-600", "--violet-700"];

  for (const fg of lightText) {
    for (const bg of LIGHT_SURFACES) {
      it(`${fg} on ${bg}`, () => {
        expect(contrast(token(fg), token(bg))).toBeGreaterThanOrEqual(AA_TEXT);
      });
    }
  }

  for (const fg of ["--moon", "--violet-300", "--neon-300"]) {
    it(`${fg} on ${DARK_SURFACE}`, () => {
      expect(contrast(token(fg), token(DARK_SURFACE))).toBeGreaterThanOrEqual(AA_TEXT);
    });
  }
});

// --violet-500 is the fill/border violet: below AA on white as text, so it must never be promoted
// to a text colour. Passing this guard means someone darkened it and the "fill only" note can go.
it("--violet-500 stays a fill token, not a text token", () => {
  expect(contrast(token("--violet-500"), token("--white"))).toBeLessThan(AA_TEXT);
});
