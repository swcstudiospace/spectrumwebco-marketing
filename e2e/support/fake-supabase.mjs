// Hermetic stand-in for the Supabase Auth (GoTrue) HTTP API, used by the login e2e suite.
// Node built-ins only. Run through Playwright's webServer or by hand (`npm run e2e:fake`).
//
//   E2E_FAKE_SUPABASE_PORT  listen port (default 3481); FAKE_SUPABASE_PORT is accepted as an alias
//
// Auth: GET /auth/v1/settings, GET /auth/v1/authorize, POST /auth/v1/otp, POST /auth/v1/verify,
//       POST /auth/v1/token?grant_type=web3|refresh_token|pkce, POST /auth/v1/logout, GET /auth/v1/user, GET /auth/v1/.well-known/jwks.json,
//       GET /__idp (the fake identity provider).
// Control (JSON, loopback only):
//       GET  /health
//       POST /__control/reset    restore defaults, forget requests and overrides (204)
//       POST /__control/config   { settings?: { external?: { [k]: boolean | null }, ...}, otpCode?, overrides?: { "METHOD /path": Override | null },
//                                  user?: { id?, email?, phone?, user_metadata?, app_metadata?, identities? } | null } (204)
//                                `null` in settings.external deletes a key, which models a settings response that omits `x` or `web3*`.
//                                `user` shapes every session the fake issues from then on (a null email or phone removes it); `null` clears it.
//       GET  /__control/requests every recorded request
//       GET  /__control/profiles the in-memory site_profiles rows
// PostgREST: GET|POST /rest/v1/site_profiles (eq filter, on_conflict + Prefer resolution=ignore-duplicates: only inserted rows come back),
//       GET /rest/v1/site_repo_requests (always empty). Enough for the account page and ensureMember.
//       POST /rest/v1/rpc/site_newsletter_lookup always { status: "none" }: the account page's "You're not subscribed." state.
// An Override { status, body, headers?, once?, delayMs? } beats the real handler for its "METHOD /path"; { delayMs } alone (no status, body or headers) only holds the real handler's answer back.

import { randomUUID } from "node:crypto";
import { createServer } from "node:http";

const PORT = Number(process.env.E2E_FAKE_SUPABASE_PORT ?? process.env.FAKE_SUPABASE_PORT ?? 3481);
const ISSUER = `http://127.0.0.1:${PORT}/auth/v1`;
const SESSION_SECONDS = 3600;
const MAX_BODY_BYTES = 64 * 1024;
const OTP_CODE = "123456";

function defaults() {
  return {
    // Shaped like GoTrue's settings and like the live project (phone off); `web3_*` and `x` are on so the app
    // trusts the flags and skips its probe requests. A spec deletes a key to exercise the probes.
    settings: {
      external: { email: true, google: true, x: true, phone: false, web3_ethereum: true, web3_solana: true },
      disable_signup: false,
      mailer_autoconfirm: false,
      phone_autoconfirm: false,
      sms_provider: "twilio",
      saml_enabled: false,
    },
    otpCode: OTP_CODE,
    overrides: new Map(),
    requests: [],
    refreshTokens: new Set(),
    users: new Map(),
    profiles: new Map(),
    user: null,
    n: 0,
  };
}

let state = defaults();

const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const b64url = (value) => Buffer.from(value).toString("base64url");

// Unsigned and JWT-shaped: supabase-js only reads the payload (exp, sub). No real GoTrue accepts it.
function accessToken(claims) {
  return `${b64url(JSON.stringify({ alg: "none", typ: "JWT" }))}.${b64url(JSON.stringify(claims))}.${b64url("unsigned")}`;
}

function session({ email, phone, provider, metadata = {} }) {
  const now = Math.floor(Date.now() / 1000);
  const base = {
    id: randomUUID(),
    aud: "authenticated",
    role: "authenticated",
    ...(email ? { email } : {}),
    ...(phone ? { phone } : {}),
    app_metadata: { provider },
    user_metadata: metadata,
    identities: [],
    created_at: new Date(now * 1000).toISOString(),
  };
  // A per-test user shape (see POST /__control/config): the same id twice models the same member signing in again.
  const shaped = state.user ?? {};
  const user = { ...base, ...shaped, app_metadata: { ...base.app_metadata, ...shaped.app_metadata } };
  for (const field of ["email", "phone"]) if (user[field] === null || user[field] === undefined) delete user[field];
  state.users.set(user.id, user);
  const refresh = randomUUID();
  state.refreshTokens.add(refresh);
  return {
    access_token: accessToken({ iss: ISSUER, aud: "authenticated", sub: user.id, role: "authenticated", iat: now, exp: now + SESSION_SECONDS, ...(user.email ? { email: user.email } : {}), ...(user.phone ? { phone: user.phone } : {}), app_metadata: user.app_metadata }),
    token_type: "bearer",
    expires_in: SESSION_SECONDS,
    expires_at: now + SESSION_SECONDS,
    refresh_token: refresh,
    user,
  };
}

const fail = (status, errorCode, msg) => ({ status, body: { code: status, error_code: errorCode, msg } });
const ok = (body) => ({ status: 200, body });

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new Error("body too large");
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString("utf8");
  if (!text) return null;
  if (String(req.headers["content-type"] ?? "").includes("application/x-www-form-urlencoded")) return Object.fromEntries(new URLSearchParams(text));
  return JSON.parse(text);
}

function send(res, status, body, headers = {}) {
  if (body === undefined) {
    res.writeHead(status, headers);
    return res.end();
  }
  const html = typeof body === "string";
  res.writeHead(status, { "content-type": html ? "text/html; charset=utf-8" : "application/json", "cache-control": "no-store", ...headers });
  res.end(html ? body : JSON.stringify(body));
}

function idpPage(url) {
  const redirectTo = url.searchParams.get("redirect_to") ?? "";
  const withParams = (params) => {
    const sep = redirectTo.includes("?") ? "&" : "?";
    return `${redirectTo}${sep}${new URLSearchParams(params)}`;
  };
  const approve = withParams({ code: "fake-auth-code" });
  const deny = withParams({ error: "access_denied", error_code: "access_denied", error_description: "denied" });
  const esc = (value) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fake IdP</title><main data-testid="fake-idp"><h1>Fake ${esc(url.searchParams.get("provider") ?? "")} sign-in</h1><p><a id="idp-approve" href="${esc(approve)}">Approve</a> <a id="idp-deny" href="${esc(deny)}">Deny</a></p></main>`;
}

function web3Address(message) {
  return message.split("\n")[1] ?? "";
}

const GRANTS = {
  web3(body) {
    const chain = body?.chain;
    if (chain !== "ethereum" && chain !== "solana") return fail(400, "validation_failed", "Unsupported chain");
    if (typeof body.message !== "string" || typeof body.signature !== "string") return fail(400, "validation_failed", "message and signature are required");
    if (state.settings.external[`web3_${chain}`] === false) return fail(400, "validation_failed", "Web3 provider is not enabled");
    // The app's availability probe posts a junk message; rejecting it here keeps it clear of the "disabled" pattern.
    if (!body.message.includes("wants you to sign in with your")) return fail(400, "validation_failed", "Invalid message");
    return ok(session({ provider: "web3", metadata: { custom_claims: { address: web3Address(body.message), chain } } }));
  },
  refresh_token(body) {
    if (typeof body?.refresh_token !== "string" || !state.refreshTokens.delete(body.refresh_token)) return fail(400, "refresh_token_not_found", "Invalid Refresh Token");
    return ok(session({ email: "refreshed@e2e.invalid", provider: "email" }));
  },
  pkce(body) {
    if (!body?.auth_code || !body?.code_verifier) return fail(400, "flow_state_not_found", "invalid flow state, no valid flow state found");
    return ok(session({ email: "pkce@e2e.invalid", provider: "google" }));
  },
};

const ROUTES = {
  "GET /auth/v1/settings"(req) {
    if (!req.headers.apikey) return fail(401, "no_authorization", "No API key found in request");
    return ok(state.settings);
  },
  "GET /auth/v1/authorize"(_req, url) {
    const provider = url.searchParams.get("provider") ?? "";
    const { external } = state.settings;
    const enabled = provider === "x" ? Boolean(external.x || external.twitter) : external[provider] === true;
    if (!enabled) return fail(400, "validation_failed", "Unsupported provider: provider is not enabled");
    const idp = new URL("/__idp", `http://127.0.0.1:${PORT}`);
    idp.searchParams.set("provider", provider);
    idp.searchParams.set("redirect_to", url.searchParams.get("redirect_to") ?? "");
    idp.searchParams.set("state", "fake-state");
    return { status: 302, body: undefined, headers: { location: idp.href } };
  },
  "POST /auth/v1/otp"(_req, _url, body) {
    const email = typeof body?.email === "string" ? body.email : "";
    const phone = typeof body?.phone === "string" ? body.phone : "";
    if (!email && !phone) return fail(400, "validation_failed", "To use one-time passwords you must provide an email or a phone number");
    if (email) return state.settings.external.email === false ? fail(400, "email_provider_disabled", "Email logins are disabled") : ok({});
    return state.settings.external.phone ? ok({ message_id: "fake-message" }) : fail(400, "phone_provider_disabled", "Unsupported phone provider");
  },
  "POST /auth/v1/verify"(_req, _url, body) {
    if (body?.type !== "sms" || typeof body.phone !== "string") return fail(400, "validation_failed", "Only sms verification is supported");
    if (body.token !== state.otpCode) return fail(403, "otp_expired", "Token has expired or is invalid");
    return ok(session({ phone: body.phone.replace(/^\+/, ""), provider: "phone" }));
  },
  // Sign-out: GoTrue answers 204. The browser drops its cookies itself, so nothing else has to change here.
  "POST /auth/v1/logout"() {
    return { status: 204, body: undefined };
  },
  "POST /auth/v1/token"(_req, url, body) {
    const grant = GRANTS[url.searchParams.get("grant_type") ?? ""];
    return grant ? grant(body) : fail(400, "unsupported_grant_type", "unsupported grant type");
  },
  "GET /auth/v1/user"(req) {
    const bearer = /^Bearer (.+)$/.exec(String(req.headers.authorization ?? ""))?.[1];
    const parts = bearer?.split(".") ?? [];
    try {
      const claims = parts.length === 3 ? JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")) : null;
      const user = claims?.iss === ISSUER && claims.exp > Date.now() / 1000 ? state.users.get(claims.sub) : null;
      if (user) return ok(user);
    } catch {
      // fall through to the 401
    }
    return fail(401, "bad_jwt", "invalid JWT");
  },
  "GET /auth/v1/.well-known/jwks.json"() {
    return ok({ keys: [] });
  },
  "GET /__idp"(_req, url) {
    return { status: 200, body: idpPage(url) };
  },
  "GET /rest/v1/site_profiles"(req, url) {
    const id = /^eq\.(.+)$/.exec(url.searchParams.get("id") ?? "")?.[1];
    const found = [...state.profiles.values()].filter((row) => !id || row.id === id);
    // maybeSingle asks for one object when the Accept header says so, an array otherwise.
    if (!String(req.headers.accept ?? "").includes("vnd.pgrst.object")) return ok(found);
    return found.length === 1 ? ok(found[0]) : { status: 406, body: { code: "PGRST116", message: "JSON object requested, multiple (or no) rows returned", details: `The result contains ${found.length} rows`, hint: null } };
  },
  "POST /rest/v1/site_profiles"(req, _url, body) {
    const prefer = String(req.headers.prefer ?? "");
    const inserted = [];
    for (const row of Array.isArray(body) ? body : [body]) {
      if (!isObject(row) || typeof row.id !== "string") return { status: 400, body: { code: "23502", message: "null value in column id" } };
      if (state.profiles.has(row.id)) {
        // ON CONFLICT DO NOTHING: the row is skipped and not returned.
        if (prefer.includes("resolution=ignore-duplicates")) continue;
        return { status: 409, body: { code: "23505", message: "duplicate key value violates unique constraint" } };
      }
      const stored = { display_name: null, github_username: null, newsletter: false, created_at: new Date().toISOString(), ...row };
      state.profiles.set(row.id, stored);
      inserted.push(stored);
    }
    return { status: 201, body: prefer.includes("return=representation") ? inserted : undefined };
  },
  "GET /rest/v1/site_repo_requests"() {
    return ok([]);
  },
  // lib/newsletter.ts lookup(): no newsletter rows are modelled, so every member is "none" (no token).
  "POST /rest/v1/rpc/site_newsletter_lookup"() {
    return ok({ status: "none" });
  },
};

function overrideKey(method, path) {
  return `${method} ${path}`;
}

function applyConfig(body) {
  if (!isObject(body)) return;
  if (isObject(body.settings)) {
    const { external, ...rest } = body.settings;
    Object.assign(state.settings, rest);
    for (const [name, value] of Object.entries(isObject(external) ? external : {})) {
      if (value === null) delete state.settings.external[name];
      else state.settings.external[name] = value;
    }
  }
  if (typeof body.otpCode === "string") state.otpCode = body.otpCode;
  if ("user" in body) state.user = isObject(body.user) ? body.user : null;
  for (const [key, value] of Object.entries(isObject(body.overrides) ? body.overrides : {})) {
    if (value === null) state.overrides.delete(key);
    else state.overrides.set(key, value);
  }
}

async function control(req, res, url) {
  if (req.method === "POST" && url.pathname === "/__control/reset") {
    state = defaults();
    return send(res, 204);
  }
  if (req.method === "POST" && url.pathname === "/__control/config") {
    applyConfig(await readBody(req));
    return send(res, 204);
  }
  if (req.method === "GET" && url.pathname === "/__control/requests") return send(res, 200, state.requests);
  if (req.method === "GET" && url.pathname === "/__control/profiles") return send(res, 200, [...state.profiles.values()]);
  return send(res, 404, fail(404, "not_found", "unknown control endpoint").body);
}

function cors(req, res) {
  res.setHeader("access-control-allow-origin", req.headers.origin ?? "*");
  // A wildcard does not cover Authorization, so echo what the preflight asked for.
  res.setHeader("access-control-allow-headers", req.headers["access-control-request-headers"] ?? "apikey, authorization, content-type, x-client-info, x-supabase-api-version");
  res.setHeader("access-control-allow-methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  res.setHeader("access-control-expose-headers", "*");
  res.setHeader("vary", "origin");
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://127.0.0.1:${PORT}`);
  cors(req, res);
  if (req.method === "OPTIONS") return send(res, 204);
  if (url.pathname === "/health") return send(res, 200, "ok");
  if (url.pathname.startsWith("/__control/")) return control(req, res, url);

  let body = null;
  try {
    body = await readBody(req);
  } catch {
    return send(res, 400, fail(400, "bad_json", "Could not parse request body").body);
  }

  const key = overrideKey(req.method, url.pathname);
  const override = state.overrides.get(key);
  const route = ROUTES[key];
  const record = {
    n: ++state.n,
    method: req.method,
    path: url.pathname,
    query: Object.fromEntries(url.searchParams),
    // A browser sends Sec-Fetch-Site (even on a top-level navigation, which has no Origin); Node's fetch only sends Sec-Fetch-Mode.
    source: req.headers.origin || req.headers["sec-fetch-site"] ? "browser" : "server",
    contentType: req.headers["content-type"] ?? null,
    hasAuthorization: Boolean(req.headers.authorization),
    body,
    handled: Boolean(override || route),
  };
  state.requests.push(record);

  if (override) {
    if (override.once) state.overrides.delete(key);
    // Holds the answer back, so a spec can look at the page while the request is in flight.
    if (override.delayMs) await new Promise((resolve) => setTimeout(resolve, override.delayMs));
    // A delay on its own only slows the real handler: the answer is still the one the fake would have given.
    if (override.status !== undefined || override.body !== undefined || override.headers !== undefined || !route) return send(res, override.status ?? 200, override.body, override.headers);
  }
  if (!route) return send(res, 404, fail(404, "not_found", `No fake for ${key}`).body);
  const out = route(req, url, body);
  return send(res, out.status, out.body, out.headers);
});

server.listen(PORT, "127.0.0.1", () => console.log(`fake supabase on http://127.0.0.1:${PORT}`));
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => server.close(() => process.exit(0)));
