import http from "node:http";

const id = process.env.GOOGLE_CLIENT_ID;
const secret = process.env.GOOGLE_CLIENT_SECRET;
if (!id || !secret) {
  console.error("Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to the PRODUCTION OAuth client's id + secret (create the client in Google Cloud first if none exists yet), then run: node scripts/google-token.mjs");
  console.error("Web client: temporarily add http://localhost:5178 to its Authorized redirect URIs for the mint and remove it after; Desktop client: nothing to register (loopback works as-is). The minted token is bound to client + user + scopes, not to localhost, so it is production-valid.");
  process.exit(1);
}

const redirect = "http://localhost:5178";
const scopes = [
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/calendar.freebusy",
  "https://www.googleapis.com/auth/meetings.space.settings",
  "https://www.googleapis.com/auth/gmail.readonly",
];
const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
url.search = new URLSearchParams({
  client_id: id,
  redirect_uri: redirect,
  response_type: "code",
  access_type: "offline",
  prompt: "consent",
  scope: scopes.join(" "),
}).toString();

console.log("Open this URL and sign in as the calendar owner (ove@spectrumweb.co):\n\n" + url + "\n");

const server = http.createServer(async (req, res) => {
  const code = new URL(req.url ?? "/", redirect).searchParams.get("code");
  if (!code) {
    res.end("Waiting for Google…");
    return;
  }
  const token = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: id, client_secret: secret, redirect_uri: redirect, grant_type: "authorization_code" }),
  }).then((r) => r.json());
  res.end(token.refresh_token ? "Done — copy the refresh token from your terminal." : "No refresh token returned — see terminal.");
  console.log(token.refresh_token ? "GOOGLE_REFRESH_TOKEN=" + token.refresh_token : token);
  server.close();
});
server.listen(5178);
