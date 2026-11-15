#!/usr/bin/env node
// Backfill the missing member rows (public.site_profiles) for users who signed in by text or wallet.
//
// Member rule (lib/members.ts, ensureMember): a member is one site_profiles row whose id equals auth.users.id.
// Text and wallet sign-ins finish in the browser and call POST /auth/member; a user whose call never happened
// has no row. This script finds those users and inserts the same row ensureMember would have inserted.
//
// Dry run by default. Nothing is written unless --apply is passed.
// Self-contained: no imports, no .env loading. It reads exactly two environment variables.

const USAGE = `Usage:
  BACKFILL_SUPABASE_URL=<production Supabase project URL> \\
  BACKFILL_SUPABASE_SERVICE_ROLE_KEY=<service role key> \\
  node scripts/backfill-members.mjs            # dry run (default): reads only, writes nothing
  node scripts/backfill-members.mjs --apply    # insert the missing site_profiles rows

Prints counts and user ids only. Never prints emails, phone numbers, wallet addresses, names or keys.
Exit: 0 ok, 1 Supabase request failed, 2 usage or configuration error.`;

const PAGE = 1000;
const MAX_PAGES = 10_000;
const CHUNK = 100;
const NAME_MAX = 80;
const TIMEOUT_MS = 30_000;

class ApiError extends Error {}

function exit(code, message) {
  (code === 0 ? console.log : console.error)(message);
  process.exit(code);
}

// ---- arguments and configuration -------------------------------------------------------------------------------

const argv = process.argv.slice(2);
if (argv.includes("--help")) exit(0, USAGE);
if (argv.some((arg) => arg !== "--apply")) exit(2, `unknown argument (only --apply and --help exist)\n${USAGE}`);
const apply = argv.includes("--apply");

const rawUrl = (process.env.BACKFILL_SUPABASE_URL ?? "").trim();
const serviceKey = (process.env.BACKFILL_SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
if (!rawUrl) exit(2, "missing BACKFILL_SUPABASE_URL");
if (!serviceKey) exit(2, "missing BACKFILL_SUPABASE_SERVICE_ROLE_KEY");

let target;
try {
  target = new URL(rawUrl);
} catch {
  exit(2, "BACKFILL_SUPABASE_URL is not a valid URL");
}
const loopback = target.hostname === "127.0.0.1" || target.hostname === "localhost";
if (target.protocol !== "https:" && !(loopback && target.protocol === "http:")) {
  exit(2, "BACKFILL_SUPABASE_URL must be an https:// URL");
}
const base = target.origin;

// ---- Supabase access (service role; bypasses row-level security) -----------------------------------------------

async function call(path, init = {}) {
  const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, ...init.headers };
  const res = await fetch(new URL(path, base), {
    method: init.method ?? "GET",
    headers,
    body: init.body,
    redirect: "error",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) {
    let code = "";
    try {
      const body = await res.json();
      code = String(body.error_code ?? body.code ?? body.error ?? "").slice(0, 80);
    } catch {
      // The body is not JSON; the status alone is reported.
    }
    throw new ApiError(`${init.method ?? "GET"} ${path.split("?")[0]} failed: HTTP ${res.status}${code ? ` (${code})` : ""}`);
  }
  return res;
}

async function listAuthUsers() {
  const users = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const body = await (await call(`/auth/v1/admin/users?page=${page}&per_page=${PAGE}`)).json();
    const batch = Array.isArray(body) ? body : body?.users;
    if (!Array.isArray(batch)) throw new ApiError("unexpected response shape from the auth admin users endpoint");
    if (batch.length === 0) return users;
    users.push(...batch);
  }
  throw new ApiError("auth admin users listing did not end; stopped");
}

async function listMemberIds() {
  const ids = new Set();
  for (let offset = 0, pages = 0; pages < MAX_PAGES; offset += PAGE, pages += 1) {
    const rows = await (await call(`/rest/v1/site_profiles?select=id&order=id.asc&limit=${PAGE}&offset=${offset}`)).json();
    if (!Array.isArray(rows)) throw new ApiError("unexpected response shape from site_profiles");
    if (rows.length === 0) return ids;
    for (const row of rows) if (typeof row?.id === "string") ids.add(row.id);
  }
  throw new ApiError("site_profiles listing did not end; stopped");
}

async function insertMembers(rows) {
  let created = 0;
  for (let i = 0; i < rows.length; i += CHUNK) {
    // ignore-duplicates: a row created by a sign-in between the read and this write is left as it is,
    // and return=representation lists only the rows this request inserted.
    const res = await call("/rest/v1/site_profiles?on_conflict=id", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        Prefer: "resolution=ignore-duplicates,return=representation",
      },
      body: JSON.stringify(rows.slice(i, i + CHUNK)),
    });
    const inserted = await res.json();
    if (!Array.isArray(inserted)) throw new ApiError("unexpected response shape from the site_profiles insert");
    created += inserted.length;
  }
  return created;
}

// ---- the member rule, mirrored from lib/members.ts (displayName, walletOf) -------------------------------------

function parseWeb3(value) {
  if (typeof value !== "string") return null;
  const [scheme, chain, ...rest] = value.trim().split(":");
  const address = rest.join(":");
  return scheme === "web3" && chain && address ? { chain, address } : null;
}

function identitiesOf(user) {
  return Array.isArray(user.identities) ? user.identities : [];
}

// Text sign-in: a phone on the user, or a phone identity.
function signedInByText(user) {
  return Boolean(user.phone) || identitiesOf(user).some((identity) => identity?.provider === "phone");
}

// Wallet sign-in: GoTrue's web3 provider, or the `web3:<chain>:<address>` form ensureMember's walletOf reads.
function signedInByWallet(user) {
  const meta = user.user_metadata ?? {};
  const claims = meta.custom_claims;
  if (claims && typeof claims === "object" && typeof claims.address === "string" && claims.address.trim()) return true;
  if (parseWeb3(meta.sub)) return true;
  return identitiesOf(user).some(
    (identity) =>
      (typeof identity?.provider === "string" && identity.provider.startsWith("web3")) ||
      parseWeb3(identity?.identity_data?.provider_id) ||
      parseWeb3(identity?.id),
  );
}

// Same cleaning as profileName() in lib/members.ts: first non-empty name field, control characters removed, 80 max.
function profileNameOf(user) {
  const meta = user.user_metadata ?? {};
  const found = [meta.full_name, meta.name, meta.user_name, meta.preferred_username].find(
    (value) => typeof value === "string" && value.length > 0,
  );
  return (found ?? "")
    .replace(/\p{Cc}/gu, " ")
    .trim()
    .slice(0, NAME_MAX)
    .trim();
}

// ---- run -------------------------------------------------------------------------------------------------------

async function main() {
  console.log(`mode: ${apply ? "APPLY (inserts site_profiles rows)" : "DRY RUN (reads only, writes nothing)"}`);
  console.log(`target host: ${target.host}`);

  const users = await listAuthUsers();
  const members = await listMemberIds();

  let deleted = 0;
  let noSignInMethod = 0;
  let signedIn = 0;
  let alreadyMembers = 0;
  const missing = [];

  for (const user of users) {
    if (typeof user?.id !== "string") continue;
    if (user.deleted_at) {
      deleted += 1;
      continue;
    }
    const text = signedInByText(user);
    const wallet = signedInByWallet(user);
    if (!text && !wallet) {
      noSignInMethod += 1;
      continue;
    }
    signedIn += 1;
    if (members.has(user.id)) {
      alreadyMembers += 1;
      continue;
    }
    missing.push({
      id: user.id,
      method: text && wallet ? "text+wallet" : text ? "text" : "wallet",
      row: { id: user.id, display_name: profileNameOf(user) || null },
    });
  }

  console.log("");
  console.log(`auth users listed:                    ${users.length}`);
  console.log(`  skipped, deleted:                   ${deleted}`);
  console.log(`  skipped, no text or wallet sign-in: ${noSignInMethod}`);
  console.log(`signed in by text or wallet:          ${signedIn}`);
  console.log(`  already have a member row:          ${alreadyMembers}`);
  console.log(`  missing a member row:               ${missing.length}`);
  console.log(`site_profiles rows read:              ${members.size}`);

  if (missing.length > 0) {
    console.log("");
    console.log("missing member rows (user id, sign-in method):");
    for (const entry of missing) console.log(`  ${entry.id}  ${entry.method}`);
  }

  if (!apply) {
    console.log("");
    console.log(
      missing.length > 0
        ? `dry run: nothing written. Re-run with --apply to insert ${missing.length} row(s).`
        : "dry run: nothing to backfill.",
    );
    return;
  }

  if (missing.length === 0) {
    console.log("");
    console.log("apply: nothing to insert.");
    return;
  }

  const created = await insertMembers(missing.map((entry) => entry.row));
  console.log("");
  console.log(`apply: inserted ${created} of ${missing.length} row(s); ${missing.length - created} already existed by the time of the write.`);
}

try {
  await main();
} catch (error) {
  exit(1, `backfill failed: ${error instanceof ApiError ? error.message : `unexpected ${error?.name ?? "error"}`}`);
}
