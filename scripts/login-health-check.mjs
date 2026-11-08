import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tsImport } from "tsx/esm/api";

const { advance, chooseRoute, initialEntryState, probeEntry, transitionLine } = await tsImport("../lib/login-entry.ts", import.meta.url);
const { loginEntry } = await tsImport("../config/login-entry.ts", import.meta.url);

const root = fileURLToPath(new URL("../", import.meta.url));
const usage = [
  "Usage: node scripts/login-health-check.mjs [--once] [--state <path>] [--override <path>]",
  "       node scripts/login-health-check.mjs --help",
  "",
  "Probes each login entry, applies hysteresis, persists state, and prints the route.",
  "  --once              run one cycle and exit (exit 1 on checker error)",
  "  --state <path>      state file (default .login-entry-state.json at repo root)",
  "  --override <path>   JSON override file with pinnedEntry (default .login-entry-override.json at repo root)",
  "  --help              print this usage and exit",
].join("\n");

const argv = process.argv.slice(2);
if (argv.includes("--help")) {
  console.log(usage);
  process.exit(0);
}

let once = false;
let statePath = resolve(root, ".login-entry-state.json");
let overridePath = resolve(root, ".login-entry-override.json");
for (let i = 0; i < argv.length; i += 1) {
  const arg = argv[i];
  if (arg === "--once") {
    once = true;
  } else if (arg === "--state" && argv[i + 1]) {
    statePath = resolve(root, argv[(i += 1)]);
  } else if (arg === "--override" && argv[i + 1]) {
    overridePath = resolve(root, argv[(i += 1)]);
  } else {
    console.error(usage);
    process.exit(2);
  }
}

const entries = loginEntry.entries;

function isEntryState(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    (value.health === "healthy" || value.health === "unhealthy") &&
    Number.isInteger(value.failures) &&
    value.failures >= 0 &&
    Number.isInteger(value.successes) &&
    value.successes >= 0
  );
}

function readStates() {
  const states = Object.fromEntries(entries.map((entry) => [entry.name, { ...initialEntryState }]));
  if (!existsSync(statePath)) return states;
  try {
    const parsed = JSON.parse(readFileSync(statePath, "utf8"));
    for (const entry of entries) {
      const saved = parsed?.entries?.[entry.name];
      if (isEntryState(saved)) {
        states[entry.name] = { health: saved.health, failures: saved.failures, successes: saved.successes };
      }
    }
  } catch {
    // Invalid state file: every entry starts from initialEntryState.
  }
  return states;
}

function readPin() {
  if (!existsSync(overridePath)) return loginEntry.pinnedEntry;
  try {
    const parsed = JSON.parse(readFileSync(overridePath, "utf8"));
    if (parsed !== null && typeof parsed === "object" && (typeof parsed.pinnedEntry === "string" || parsed.pinnedEntry === null)) {
      return parsed.pinnedEntry;
    }
  } catch {
    // Fall through to the invalid-override log line below.
  }
  console.log(`${new Date().toISOString()} level=warn reason=override_invalid`);
  return loginEntry.pinnedEntry;
}

function writeState(snapshot) {
  const tmp = `${statePath}.tmp`;
  try {
    writeFileSync(tmp, `${JSON.stringify(snapshot, null, 2)}\n`);
    renameSync(tmp, statePath);
  } catch {
    console.log(`${new Date().toISOString()} level=error reason=state_write_failed`);
  }
}

async function cycle() {
  const pin = readPin();
  const previous = readStates();
  const next = {};

  for (const entry of entries) {
    const probe = await probeEntry(entry.url, loginEntry.health);
    const { state, transition } = advance(previous[entry.name], probe, loginEntry.health);
    next[entry.name] = state;
    if (transition) console.log(transitionLine(new Date(), entry.name, transition));
  }

  let routingPin = pin;
  if (pin !== null && !entries.some((entry) => entry.name === pin)) {
    console.log(`${new Date().toISOString()} level=warn entry=${pin} reason=pin_unknown`);
    routingPin = null;
  }

  const route = chooseRoute(entries, next, routingPin);
  writeState({
    updatedAt: new Date().toISOString(),
    pinned: pin,
    route: route ? route.name : null,
    entries: Object.fromEntries(
      entries.map((entry) => [entry.name, { health: next[entry.name].health, failures: next[entry.name].failures, successes: next[entry.name].successes }]),
    ),
  });
  console.log(`route=${route ? route.name : "none"}`);
}

function logCheckerError(err) {
  const cause = err instanceof Error ? err.message : String(err);
  console.log(`${new Date().toISOString()} level=error reason=checker_error cause=${JSON.stringify(cause.slice(0, 200))}`);
}

function sleep(ms) {
  return new Promise((done) => setTimeout(done, ms));
}

process.on("SIGINT", () => process.exit(0));
process.on("SIGTERM", () => process.exit(0));

async function main() {
  if (once) {
    try {
      await cycle();
    } catch (err) {
      logCheckerError(err);
      process.exit(1);
    }
    process.exit(0);
  }

  for (;;) {
    try {
      await cycle();
    } catch (err) {
      logCheckerError(err);
    }
    await sleep(loginEntry.health.intervalMs);
  }
}

await main();
