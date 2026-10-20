#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const logPath = path.join(root, "docs/blocked-items/RESOLUTION_LOG.md");
const text = readFileSync(logPath, "utf8");
const rows = text.match(/^\| [0-9]+ \|/gm);
const count = rows?.length ?? 0;
if (count !== 21) {
  console.error(`RESOLUTION_LOG.md: expected 21 gated rows, found ${count}`);
  process.exit(1);
}
console.log("ok: 21 deferred gates documented in RESOLUTION_LOG.md");
