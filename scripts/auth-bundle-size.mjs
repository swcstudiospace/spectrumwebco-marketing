#!/usr/bin/env node
// Downloaded JavaScript of one route, as a browser would fetch it on first load. Next 16 prints no "First Load JS"
// (node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md), so this reads the HTML a running
// `next start` serves, collects every script the page references and counts the bytes of each (raw and gzip -9).
// Built-ins only. A local developer tool: GET requests, same origin as --base, nothing is written but --out.
//
//   node scripts/auth-bundle-size.mjs --base http://127.0.0.1:3000 [--route /login] [--label text] [--out file.json] [--forbid reown,walletconnect]
//   node scripts/auth-bundle-size.mjs --compare before.json after.json
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const MOBILE_UA = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";

const USAGE = `Usage:
  node scripts/auth-bundle-size.mjs --base <origin> [--route /login] [--label <text>] [--out <file.json>] [--forbid a,b]
  node scripts/auth-bundle-size.mjs --compare <before.json> <after.json>

  --base     origin of a running \`next start\` (required)
  --route    path to measure (default /login)
  --label    name recorded in the output
  --out      write the measurement as JSON
  --forbid   comma-separated words that must not appear in any first-load script (URL or contents); exit 1 if one does
  --compare  print the difference between two --out files`;

function parseArgs(argv) {
  const out = { route: "/login", forbid: [] };
  const rest = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") out.help = true;
    else if (arg === "--compare") {
      out.compare = [argv[i + 1], argv[i + 2]];
      i += 2;
    } else if (["--base", "--route", "--label", "--out", "--forbid"].includes(arg)) {
      const value = argv[i + 1];
      if (value === undefined) throw new Error(`${arg} needs a value`);
      i += 1;
      if (arg === "--forbid") out.forbid = value.split(",").map((word) => word.trim().toLowerCase()).filter(Boolean);
      else out[arg.slice(2)] = value;
    } else rest.push(arg);
  }
  if (rest.length) throw new Error(`unexpected argument: ${rest[0]}`);
  return out;
}

const gzipBytes = (buffer) => gzipSync(buffer, { level: 9 }).length;

// <script src> and <link rel="preload|modulepreload" as="script">, in document order, without duplicates.
function scriptUrls(html) {
  const found = [];
  for (const match of html.matchAll(/<(script|link)\b([^>]*)>/gi)) {
    const name = match[1].toLowerCase();
    const attr = (key) => new RegExp(`\\s${key}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i").exec(` ${match[2]}`)?.slice(1).find((value) => value !== undefined);
    const preload = name === "link" && /^(preload|modulepreload)$/i.test(attr("rel") ?? "") && (attr("as") ?? "script").toLowerCase() === "script";
    const url = name === "script" ? attr("src") : preload ? attr("href") : undefined;
    if (url) found.push(url.replaceAll("&amp;", "&"));
  }
  return [...new Set(found)];
}

async function fetchBytes(url) {
  const res = await fetch(url, { headers: { "user-agent": MOBILE_UA, "accept-encoding": "identity" } });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return { buffer: Buffer.from(await res.arrayBuffer()), type: res.headers.get("content-type") ?? "" };
}

async function measure({ base, route, label, forbid }) {
  const origin = new URL(base).origin;
  const page = new URL(route, origin);
  const res = await fetch(page, { headers: { "user-agent": MOBILE_UA, accept: "text/html", "accept-encoding": "identity" } });
  if (!res.ok) throw new Error(`${page} answered ${res.status}`);
  const html = await res.text();

  const files = [];
  const skipped = [];
  for (const reference of scriptUrls(html)) {
    const url = new URL(reference, page);
    if (url.origin !== origin) {
      skipped.push(url.href);
      continue;
    }
    const { buffer } = await fetchBytes(url);
    files.push({ url: url.pathname + url.search, raw: buffer.length, gzip: gzipBytes(buffer), text: buffer.toString("utf8").toLowerCase() });
  }
  files.sort((a, b) => b.gzip - a.gzip);

  const forbidden = [];
  for (const file of files) for (const word of forbid) if (file.url.toLowerCase().includes(word) || file.text.includes(word)) forbidden.push({ word, url: file.url });
  const documentBytes = Buffer.from(html);
  return {
    label: label ?? route,
    base: origin,
    route,
    measuredAt: new Date().toISOString(),
    node: process.version,
    document: { raw: documentBytes.length, gzip: gzipBytes(documentBytes) },
    totals: { files: files.length, raw: files.reduce((sum, f) => sum + f.raw, 0), gzip: files.reduce((sum, f) => sum + f.gzip, 0) },
    files: files.map(({ url, raw, gzip }) => ({ url, raw, gzip })),
    skipped,
    forbid,
    forbidden,
  };
}

const kib = (bytes) => `${(bytes / 1024).toFixed(1)} KiB`;
const signed = (bytes) => `${bytes >= 0 ? "+" : "-"}${kib(Math.abs(bytes))}`;

function print(result) {
  console.log(`${result.label}  ${result.base}${result.route}`);
  for (const file of result.files) console.log(`${String(file.gzip).padStart(9)} gzip ${String(file.raw).padStart(9)} raw  ${file.url}`);
  for (const url of result.skipped) console.log(`  skipped (other origin): ${url}`);
  console.log(`total ${result.totals.files} scripts: ${result.totals.gzip} gzip (${kib(result.totals.gzip)}), ${result.totals.raw} raw (${kib(result.totals.raw)}); HTML ${result.document.gzip} gzip`);
  if (result.forbid.length) console.log(result.forbidden.length ? `FORBIDDEN found: ${result.forbidden.map((hit) => `${hit.word} in ${hit.url}`).join("; ")}` : `forbidden words absent: ${result.forbid.join(", ")}`);
}

function compare([beforePath, afterPath]) {
  if (!beforePath || !afterPath) throw new Error("--compare needs two files");
  const [before, after] = [beforePath, afterPath].map((path) => JSON.parse(readFileSync(path, "utf8")));
  console.log(`before: ${before.label} (${before.totals.files} scripts)  after: ${after.label} (${after.totals.files} scripts)`);
  console.log(`gzip  ${before.totals.gzip} -> ${after.totals.gzip}  (${signed(after.totals.gzip - before.totals.gzip)}, ${(((after.totals.gzip - before.totals.gzip) / before.totals.gzip) * 100).toFixed(1)}%)`);
  console.log(`raw   ${before.totals.raw} -> ${after.totals.raw}  (${signed(after.totals.raw - before.totals.raw)})`);
  console.log(`HTML gzip  ${before.document.gzip} -> ${after.document.gzip}`);
  const names = new Set(before.files.map((f) => f.url));
  const added = after.files.filter((f) => !names.has(f.url));
  console.log(`chunk names differ between builds, so only totals are comparable; scripts only in after: ${added.length}`);
}

try {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) console.log(USAGE);
  else if (args.compare) compare(args.compare);
  else if (!args.base) throw new Error("--base is required");
  else {
    const result = await measure(args);
    print(result);
    if (args.out) writeFileSync(args.out, `${JSON.stringify(result, null, 2)}\n`);
    if (result.forbidden.length) process.exitCode = 1;
  }
} catch (error) {
  console.error(`${error instanceof Error ? error.message : error}\n\n${USAGE}`);
  process.exitCode = 2;
}
