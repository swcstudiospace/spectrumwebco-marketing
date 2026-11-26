import { tsImport } from "tsx/esm/api";

const { runDoctor, renderResults, exitCode } = await tsImport("../lib/auth/doctor.ts", import.meta.url);

const usage = [
  "Usage: node --env-file=.env.local scripts/auth-doctor.mjs [--site <origin>] [--strict]",
  "       node scripts/auth-doctor.mjs --help",
  "",
  "Read-only check of the sign-in setup. Prints one 'PASS|WARN|FAIL <check> <reason>' line per",
  "check and never a value. Writes nothing: not a file, not a hosted setting. The only POSTs are",
  "an unsigned call to each of the site's two hook routes (expected 401) and, when nothing else",
  "can say whether Web3 is on, one probe of the Supabase Web3 sign-in.",
  "",
  "  --site <origin>   site to probe (default NEXT_PUBLIC_SITE_URL, else https://www.spectrumweb.co)",
  "  --strict          exit 1 on any WARN as well as on a FAIL",
  "  --help            print this usage and exit 0",
  "",
  "Reads NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (required),",
  "NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_TURNSTILE_SITE_KEY and, for the project-settings checks,",
  "SUPABASE_ACCESS_TOKEN (a personal access token; local shell only, never set it in Vercel).",
  "Exit: 0 no FAIL, 1 a FAIL (or a WARN with --strict), 2 the doctor could not run.",
].join("\n");

const argv = process.argv.slice(2);
if (argv.includes("--help")) {
  console.log(usage);
  process.exit(0);
}

let site;
let strict = false;
for (let i = 0; i < argv.length; i += 1) {
  const arg = argv[i];
  if (arg === "--strict") strict = true;
  else if (arg === "--site" && argv[i + 1] !== undefined) site = argv[++i];
  else {
    console.log("FAIL  config.args              unknown_flag");
    console.log(usage);
    process.exit(2);
  }
}

let results;
try {
  results = await runDoctor({ fetch, env: process.env, site });
} catch {
  // A guard violation is a bug in the doctor, not a runtime condition: report a fixed reason and exit 2, never the error text.
  console.log(renderResults([{ level: "FAIL", id: "config.env", reason: "internal_error" }])[0]);
  process.exit(2);
}
for (const line of renderResults(results)) console.log(line);
process.exit(exitCode(results, { strict }));
