import { createServer } from "node:http";
import { chmodSync, writeFileSync } from "node:fs";
import { tsImport } from "tsx/esm/api";

const { XAI_REDIRECT, authorizeUrl, exchangeCode, pkcePair } = await tsImport("../lib/xai-auth.ts", import.meta.url);

const pair = pkcePair();
const url = authorizeUrl(pair);
const store = new URL("../.xai-oauth.json", import.meta.url);

const server = createServer((req, res) => {
  const incoming = new URL(req.url ?? "/", XAI_REDIRECT);
  if (incoming.pathname !== "/callback") {
    res.writeHead(404);
    res.end();
    return;
  }
  const state = incoming.searchParams.get("state") ?? "";
  const code = incoming.searchParams.get("code") ?? "";
  const failed = incoming.searchParams.get("error") ?? "";
  res.writeHead(200, { "content-type": "text/plain" });
  res.end(failed || state !== pair.state || !code ? "Login failed. You can close this tab." : "Logged in. You can close this tab.");
  server.close();
  if (failed || state !== pair.state || !code) {
    console.error(failed ? "xai login denied" : "xai login state mismatch");
    process.exit(1);
  }
  exchangeCode({ code, verifier: pair.verifier })
    .then((tokens) => {
      if (!tokens.refresh) {
        console.error("xai login returned no refresh token");
        process.exit(1);
      }
      writeFileSync(store, `${JSON.stringify({ refresh_token: tokens.refresh })}\n`, { mode: 0o600 });
      chmodSync(store, 0o600);
      console.error("Logged in. Set XAI_OAUTH_REFRESH_TOKEN from .xai-oauth.json. Do not commit that file.");
      console.error("Voice calls api.x.ai with the refreshed bearer. The chat proxy is not used.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("xai login exchange failed", err instanceof Error ? err.name : "exchange");
      process.exit(1);
    });
});

// The callback listens on the host and port of the redirect URI, the one source for both.
const redirect = new URL(XAI_REDIRECT);
server.listen(Number(redirect.port), redirect.hostname, () => {
  console.error(url);
  console.error("Open that URL, sign in with the Grok Ultra account, and approve the request.");
});
server.on("error", () => {
  console.error(`${redirect.host} is already in use. Stop the other listener and run this again.`);
  process.exit(1);
});
setTimeout(() => {
  console.error("xai login timed out");
  process.exit(1);
}, 5 * 60 * 1000);
