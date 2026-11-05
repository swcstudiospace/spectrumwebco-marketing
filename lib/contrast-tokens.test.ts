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
  const channel = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(fg: string, bg: string): number {
  const [a, b] = [luminance(fg), luminance(bg)];
  const hi = Math.max(a, b);
  const lo = Math.min(a, b);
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
