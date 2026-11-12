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
  "OUTBOUND_OP_KEY",
];

// dotenv-style value: a quoted value is read up to its closing quote, so a ` #` inside it stays in the
// secret. An unquoted value ends at an inline ` #` comment.
function parseValue(raw) {
  const value = raw.trim();
  if (value[0] === '"' || value[0] === "'") {
    const end = value.indexOf(value[0], 1);
    if (end !== -1) return value.slice(1, end);
  }
  return value.replace(/\s+#.*$/, "");
}

// The env file is the first argument that is not a flag, so `--prod` may come before it.
const file = process.argv.slice(2).find((arg) => !arg.startsWith("--"));
const values = { ...process.env };
if (file) {
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!m) continue;
    values[m[1]] = parseValue(m[2]);
  }
}

const prod = process.argv.includes("--prod") ? ["--prod"] : [];
let failed = 0;
for (const key of KEYS) {
  if (!values[key]) {
    console.log(`skip  ${key} (not set)`);
    continue;
  }
  // The value goes on stdin, which the Convex CLI reads when the value argument is omitted, so the secret never appears in argv.
  const res = spawnSync("npx", ["convex", "env", "set", ...prod, key], { input: values[key], stdio: ["pipe", "ignore", "inherit"] });
  console.log(res.status === 0 ? `set   ${key}` : `FAIL  ${key}`);
  if (res.status !== 0) failed++;
}
process.exit(failed ? 1 : 0);
