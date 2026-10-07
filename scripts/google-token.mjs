import http from "node:http";
import { exec } from "node:child_process";
import readline from "node:readline";

const PORT = 5178;
const redirect = `http://localhost:${PORT}`;
const scopes = [
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/calendar.freebusy",
  "https://www.googleapis.com/auth/meetings.space.settings",
  "https://www.googleapis.com/auth/gmail.readonly",
];

function ask(question, hidden) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) rl._writeToOutput = () => {};
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer.trim());
    });
  });
}

const id = process.env.GOOGLE_CLIENT_ID || (await ask("Client ID: ", false));
const secret = process.env.GOOGLE_CLIENT_SECRET || (await ask("Client secret (hidden): ", true));
if (!id || !secret) {
  console.error("Client ID and secret are both required.");
  process.exit(1);
}

const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
url.search = new URLSearchParams({
  client_id: id,
  redirect_uri: redirect,
  response_type: "code",
  access_type: "offline",
  prompt: "consent",
  scope: scopes.join(" "),
}).toString();

const server = http.createServer(async (req, res) => {
  const params = new URL(req.url ?? "/", redirect).searchParams;
  const error = params.get("error");
  const code = params.get("code");
  if (error) {
    res.end(`Google returned an error: ${error}. See the terminal.`);
    console.error(`\nGoogle returned an error: ${error}`);
    server.close();
    process.exit(1);
  }
  if (!code) {
    res.end("Waiting for Google…");
    return;
  }
  const token = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: id, client_secret: secret, redirect_uri: redirect, grant_type: "authorization_code" }),
  }).then((r) => r.json());
  if (token.refresh_token) {
    res.end("Done. Copy the refresh token from your terminal.");
    console.log("\nGOOGLE_REFRESH_TOKEN=" + token.refresh_token);
    console.log("Scopes granted: " + token.scope);
  } else {
    res.end("No refresh token returned. See the terminal.");
    console.error("\nNo refresh token returned:", token);
  }
  server.close();
});

server.on("error", (e) => {
  console.error(e.code === "EADDRINUSE" ? `Port ${PORT} is already in use. Close whatever is using it and retry.` : e);
  process.exit(1);
});

server.listen(PORT, () => {
  console.log("\nOpening Google. Sign in as the calendar owner (ove@spectrumweb.co).");
  console.log("If the browser does not open, paste this URL:\n\n" + url + "\n");
  exec(`open "${url.toString()}"`, () => {});
});
