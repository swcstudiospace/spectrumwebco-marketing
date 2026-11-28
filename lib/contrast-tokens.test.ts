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

const STYLE_FILES = ["globals.css", "cyber.css"] as const;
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
const LARGE_TEXT = 3;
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

  for (const fg of ["--moon", "--violet-300", "--neon-300", "--neon-200"]) {
    it(`${fg} on ${DARK_SURFACE}`, () => {
      expect(contrast(token(fg), token(DARK_SURFACE))).toBeGreaterThanOrEqual(AA_TEXT);
    });
  }

  // White text on the violet button/surface backgrounds (btn--primary, the skip link, dark-chapter ghost
  // links): a pair this stylesheet surface relies on but the light-text list above never asserted.
  for (const bg of ["--violet-600", "--violet-700", "--violet-800"]) {
    it(`--white on ${bg}`, () => {
      expect(contrast(token("--white"), token(bg))).toBeGreaterThanOrEqual(AA_TEXT);
    });
  }

  // .step__num is 52-76px display text, so the WCAG large-text floor (3:1) is the correct bar for its
  // base color. The live path is the cyber override (--neon-200 on the dark/--chapter--step surfaces),
  // asserted above; lilac backgrounds are deliberately not claimed for the base color.
  it("--violet-400 on --white (large display text)", () => {
    expect(contrast(token("--violet-400"), token("--white"))).toBeGreaterThanOrEqual(LARGE_TEXT);
  });

  // D-06 owner-accepted exemption, made explicit: the desktop-only HUD puts --muted over the dark stage
  // (~3.1:1), below the 4.5:1 text floor. Pin the 3:1 floor so a palette change fails loudly here instead
  // of passing silently on the light-surface checks.
  it("--muted on --night (D-06 HUD exemption)", () => {
    expect(contrast(token("--muted"), token(DARK_SURFACE))).toBeGreaterThanOrEqual(LARGE_TEXT);
  });

  // Non-text content floor for the violet-500 footer icon mark (a 16px icon, not text).
  it("--violet-500 on --white (icon mark, non-text)", () => {
    expect(contrast(token("--violet-500"), token("--white"))).toBeGreaterThanOrEqual(LARGE_TEXT);
  });
});

// Every `color: var(--x)` used as text in the phase's stylesheets must have an asserted pair above or an
// explicit exemption here, so a new text color cannot appear unguarded.
const GUARDED_TEXT_TOKENS: Record<string, true> = {
  "--ink": true, "--ink-soft": true, "--muted": true, "--violet-400": true, "--violet-600": true,
  "--violet-700": true, "--violet-800": true, "--moon": true, "--violet-300": true, "--neon-200": true,
  "--neon-300": true, "--white": true,
};

// Non-text or decorative `color: var(--x)` uses, each with its reason for holding no AA pair.
const TEXT_TOKEN_EXEMPTIONS: Record<string, string> = {
  "--violet-500": "footer icon mark (non-text content); asserted at the 3:1 non-text floor above",
  "--neon": "glitch ghost (::before chromatic-aberration copy), decorative and mostly transparent",
  "--lilac-200": "toast close SVG glyph (non-text content) over the dark toast surface",
};

// Fallback custom properties in `color: var(--x, fallback)`: the resolved literal is itself a guarded
// token (asserted above), so guarding the literal covers these.
const FALLBACK_TEXT_PROPS: Record<string, true> = { "--eyebrow": true };

function textTokenRefs(file: string): string[] {
  const css = readFileSync(path.join(process.cwd(), "app", file), "utf8");
  // Anchored to the `color` property proper: `border-color:` / `text-decoration-color:` etc. are not text.
  return [...css.matchAll(/(?:^|[\s;{])color\s*:\s*var\((--[\w-]+)/g)].map((m) => m[1]);
}

describe("every text color is guarded", () => {
  const used = new Set(STYLE_FILES.flatMap(textTokenRefs));

  it("finds the text-color corpus", () => {
    expect(used.size).toBeGreaterThan(10);
    expect(used.has("--violet-400")).toBe(true);
    expect(used.has("--neon-200")).toBe(true);
  });

  it("has an asserted pair or an explicit exemption for every used token", () => {
    for (const ref of used) {
      if (ref in TEXT_TOKEN_EXEMPTIONS) continue;
      if (!tokens[ref]) {
        expect(
          Object.hasOwn(FALLBACK_TEXT_PROPS, ref),
          `${ref} is used as text but resolves to no hex token and has no fallback entry`,
        ).toBe(true);
        continue;
      }
      expect(Object.hasOwn(GUARDED_TEXT_TOKENS, ref), `${ref} is used as text but has no asserted pair`).toBe(true);
    }
  });

  it("holds no stale exemption", () => {
    for (const name of Object.keys(TEXT_TOKEN_EXEMPTIONS)) {
      expect(used.has(name), `${name} exemption is stale: the token no longer appears as text`).toBe(true);
    }
  });
});

describe("SCRUB_IDLE matches .scrub opacity", () => {
  // Owner decision 2026-11-01 (lib/motion/spine.ts): floor 0.9, text must stay above contrast at rest.
  // The value is pinned, not just the cross-file equality, so the two cannot drift together unnoticed.
  const OWNER_VALUE = 0.9;
  const PLAN_FLOOR = 0.72;

  it("parses both and requires equality at the owner value", () => {
    const spine = readFileSync(path.join(process.cwd(), "lib", "motion", "spine.ts"), "utf8");
    const idle = /SCRUB_IDLE\s*=\s*([0-9.]+)/.exec(spine)?.[1];
    const css = readFileSync(path.join(process.cwd(), "app", "globals.css"), "utf8");
    const scrub = /\.scrub\s*\{[^}]*?opacity:\s*([0-9.]+)/.exec(css)?.[1];
    expect(idle, "SCRUB_IDLE could not be parsed from lib/motion/spine.ts").toBeDefined();
    expect(scrub, ".scrub opacity could not be parsed from app/globals.css").toBeDefined();
    expect(Number(idle)).toBe(Number(scrub));
    expect(Number(idle)).toBe(OWNER_VALUE);
    expect(Number(idle)).toBeGreaterThanOrEqual(PLAN_FLOOR);
  });
});
