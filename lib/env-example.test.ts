import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { must } from "@/lib/must";

// D-13: .env.example lists every environment name the code reads, names
// only. This guard statically scans non-test source and fails naming any
// code-read name missing from .env.example.

const ROOT = process.cwd();
const SKIP_DIRS: Record<string, true> = { "convex/_generated": true };
const DIRS = ["lib", "app", "components", "emails", "convex", "scripts"];
const SOURCE_EXT: Record<string, true> = { ".ts": true, ".tsx": true, ".mjs": true };

function sources(dir: string): string[] {
  const out: string[] = [];
  const walk = (current: string) => {
    for (const entry of readdirSync(current)) {
      const full = path.join(current, entry);
      const rel = path.relative(ROOT, full);
      if (statSync(full).isDirectory()) {
        if (!SKIP_DIRS[rel]) walk(full);
      } else if (SOURCE_EXT[path.extname(full)] && !/\.test\.[^.]+$/.test(entry)) {
        out.push(full);
      }
    }
  };
  walk(path.join(ROOT, dir));
  return out;
}

// Static patterns only, no dynamic-name handling: process.env.NAME,
// env.NAME (a defaulted process.env alias, e.g. smsConfig) and env("NAME")
// (the scripts/tavus-pal.mjs helper).
function namesIn(text: string): string[] {
  const found = new Set<string>();
  for (const match of text.matchAll(/process\.env\.([A-Z][A-Z0-9_]*)/g)) found.add(must(match[1], "env name"));
  for (const match of text.matchAll(/\benv\.([A-Z][A-Z0-9_]*)/g)) found.add(must(match[1], "env name"));
  for (const match of text.matchAll(/\benv\(\s*["']([A-Z][A-Z0-9_]*)["']/g)) found.add(must(match[1], "env name"));
  return [...found];
}

// Platform-provided names actually found in source: set by the host, never
// by the operator, so they stay out of .env.example.
const ALLOWLIST: Record<string, true> = { NODE_ENV: true, VERCEL: true, VERCEL_ENV: true, NEXT_RUNTIME: true, CI: true };

// Three NON-SECRET names whose .env.example line carries the documented
// default, so copying the template cannot shadow code defaults with blanks
// (blank NEXT_PUBLIC_SITE_URL made `new URL("")` throw in app/layout.tsx;
// blank CONVEX_URL disabled the documented Convex fallback). Secrets never
// carry values: anything not named here must stay blank.
const VALUED_ALLOWLIST: Record<string, string> = {
  NEXT_PUBLIC_SITE_URL: "https://www.spectrumweb.co",
  EMAIL_FROM: "Spectrum Web Co <ove@spectrumweb.co>",
  CONTACT_TO_EMAIL: "ove@spectrumweb.co",
};

function exampleNames(): Set<string> {
  const names = new Set<string>();
  for (const line of readFileSync(path.join(ROOT, ".env.example"), "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Z][A-Z0-9_]*)\s*=/);
    if (match) names.add(must(match[1], "env name"));
  }
  return names;
}

describe("env example coverage", () => {
  it("lists every code-read env name", () => {
    const example = exampleNames();
    const missing = new Map<string, string[]>();
    for (const dir of DIRS) {
      for (const file of sources(dir)) {
        const rel = path.relative(ROOT, file);
        for (const name of namesIn(readFileSync(file, "utf8"))) {
          if (!ALLOWLIST[name] && !example.has(name)) {
            if (!missing.has(name)) missing.set(name, []);
            missing.get(name)!.push(rel);
          }
        }
      }
    }
    expect(
      [...missing].map(([name, files]) => `${name} (read in ${files.join(", ")})`),
      "code-read env names missing from .env.example",
    ).toEqual([]);
  });

  it("carries values only for the documented non-secret defaults", () => {
    const valued: Record<string, string> = {};
    for (const line of readFileSync(path.join(ROOT, ".env.example"), "utf8").split(/\r?\n/)) {
      const match = line.match(/^\s*(?:export\s+)?([A-Z][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (match && match[2] !== "") valued[must(match[1], "env name")] = must(match[2], "env value");
    }
    expect(valued, ".env.example lines carrying values").toEqual(VALUED_ALLOWLIST);
  });

  it("never ships GOOGLE_CALENDAR_ID", () => {
    const text = readFileSync(path.join(ROOT, ".env.example"), "utf8");
    expect(text).not.toMatch(/^[^#\n]*\bGOOGLE_CALENDAR_ID\b/m);
  });
});
