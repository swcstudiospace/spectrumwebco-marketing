import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { must } from "@/lib/must";

// The auth docs are an operator's only map of a system that spans four dashboards. This guard keeps
// their links resolving, keeps .env.example in step with the auth code, and keeps secrets out of text.

const ROOT = process.cwd();
const read = (rel: string) => readFileSync(path.join(ROOT, rel), "utf8");

function docsAuth(): string[] {
  return readdirSync(path.join(ROOT, "docs/auth"))
    .filter((name) => name.endsWith(".md"))
    .map((name) => `docs/auth/${name}`);
}

function walk(rel: string): string[] {
  const full = path.join(ROOT, rel);
  if (!existsSync(full)) return [];
  if (!statSync(full).isDirectory()) return [rel];
  return readdirSync(full).flatMap((name) => walk(path.join(rel, name)));
}

describe("auth documentation links", () => {
  it("every relative markdown link resolves to a file", () => {
    const broken: string[] = [];
    for (const doc of [...docsAuth(), "AUTH-SETUP.md"]) {
      for (const match of read(doc).matchAll(/\]\(([^)\s]+)\)/g)) {
        const target = must(match[1], "link target");
        if (/^(https?:|mailto:|#)/.test(target)) continue;
        const file = must(target.split("#")[0], "link path");
        if (!existsSync(path.resolve(ROOT, path.dirname(doc), file))) broken.push(`${doc} -> ${target}`);
      }
    }
    expect(broken).toEqual([]);
  });
});

describe("auth environment names", () => {
  const SOURCES = ["lib/auth", "app/auth", "app/api/auth", "components/auth", "lib/sms.ts", "lib/supabase"];
  const PLATFORM = /^(NODE_ENV|NEXT_RUNTIME|NEXT_PHASE|CI|VERCEL.*)$/;

  it("every name the auth code reads is declared in .env.example", () => {
    const declared = new Set<string>();
    for (const line of read(".env.example").split(/\r?\n/)) {
      const match = line.match(/^\s*(?:#\s*)?([A-Z][A-Z0-9_]*)=/);
      if (match) declared.add(must(match[1], "env name"));
    }
    const missing = new Map<string, string[]>();
    const check = (name: string, file: string) => {
      if (PLATFORM.test(name) || declared.has(name)) return;
      missing.set(name, [...(missing.get(name) ?? []), file]);
    };
    for (const file of SOURCES.flatMap(walk)) {
      if (!/\.tsx?$/.test(file) || /\.test\.tsx?$/.test(file)) continue;
      const text = read(file);
      for (const match of text.matchAll(/\b(?:process\.)?env\.([A-Z][A-Z0-9_]{2,})/g)) check(must(match[1], "env name"), file);
      // Destructured reads (`const { FOO } = process.env`, `const { FOO: f } = env`) are invisible to the dot pattern
      // above: every destructured name must also be declared, so the guard cannot be bypassed by renaming the read shape.
      for (const match of text.matchAll(/\{([^}]*)\}\s*=(?!=)\s*(?:process\.)?env\b/g)) {
        const body = must(match[1], "destructured env names");
        for (const part of body.split(",")) {
          const name = part.trim().match(/^([A-Z][A-Z0-9_]{2,})\b/)?.[1];
          if (name) check(name, file);
        }
      }
    }
    expect([...missing].map(([name, files]) => `${name} (read in ${[...new Set(files)].join(", ")})`)).toEqual([]);
  });
});

describe("secret hygiene", () => {
  // Shapes of the credentials this system handles. Names of variables are fine; values never are.
  const SECRET_SHAPES: [string, RegExp][] = [
    ["Supabase secret key", /sb_secret_[A-Za-z0-9_-]{8,}/],
    ["Supabase publishable key", /sb_publishable_[A-Za-z0-9_-]{16,}/],
    ["webhook secret", /whsec_[A-Za-z0-9+/=]{16,}/],
    ["JWT", /eyJ[A-Za-z0-9_-]{20,}\./],
    ["Twilio account SID", /AC[0-9a-f]{32}/],
    ["Resend key", /re_[A-Za-z0-9]{20,}/],
    ["private key block", /-----BEGIN/],
    ["Google client id", /\d{9,}-[a-z0-9]+\.apps\.googleusercontent\.com/],
  ];

  it("no auth doc, README or .env.example carries a secret-shaped string", () => {
    const hits: string[] = [];
    for (const file of [...docsAuth(), "AUTH-SETUP.md", "README.md", ".env.example"]) {
      const text = read(file);
      for (const [label, pattern] of SECRET_SHAPES) if (pattern.test(text)) hits.push(`${file}: ${label}`);
    }
    expect(hits).toEqual([]);
  });
});
