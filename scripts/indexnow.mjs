import { readdirSync } from "node:fs";

// A blank template copy counts as unset rather than shadowing the default.
const site = process.env.SITE_URL?.trim() || "https://www.spectrumweb.co";
const key = readdirSync(new URL("../public/", import.meta.url)).find((f) => /^[a-f0-9]{32}\.txt$/.test(f))?.replace(".txt", "");
if (!key) throw new Error("IndexNow key file missing from public/");

const sitemap = await fetch(`${site}/sitemap.xml`);
if (!sitemap.ok) throw new Error(`sitemap.xml returned ${sitemap.status} for ${site}`);
const xml = await sitemap.text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URLs`);
if (!res.ok) {
  console.error("IndexNow rejected the submission.");
  process.exit(1);
}
