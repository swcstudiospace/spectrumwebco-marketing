import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const KEYS = [
  "SITE_SERVER_SECRET",
  "SITE_URL",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "GOOGLE_REFRESH_TOKEN",
  "TAVUS_API_KEY",
  "TAVUS_PAL_ID",
  "TAVUS_OUTBOUND_PAL_ID",
  "TAVUS_FACE_ID",
  "TAVUS_MEMORY",
  "TAVUS_CHAPTER_DOCUMENTS",
  "HINDSIGHT_API_URL",
  "HINDSIGHT_API_KEY",
];

const file = process.argv[2];
const values = { ...process.env };
if (file) {
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (!m) continue;
    const quoted = m[2].match(/^(["'])(.*)\1$/);
    values[m[1]] = quoted ? quoted[2] : m[2].replace(/\s+#.*$/, "");
  }
}

const prod = process.argv.includes("--prod") ? ["--prod"] : [];
let failed = 0;
for (const key of KEYS) {
  if (!values[key]) {
    console.log(`skip  ${key} (not set)`);
    continue;
  }
  const res = spawnSync("npx", ["convex", "env", "set", ...prod, key, values[key]], { stdio: ["ignore", "ignore", "inherit"] });
  console.log(res.status === 0 ? `set   ${key}` : `FAIL  ${key}`);
  if (res.status !== 0) failed++;
}
process.exit(failed ? 1 : 0);
