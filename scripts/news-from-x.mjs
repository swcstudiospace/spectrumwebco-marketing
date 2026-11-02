import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tsImport } from "tsx/esm/api";

const { fetchXPost, xPostId } = await tsImport("../lib/x-post.ts", import.meta.url);

const args = process.argv.slice(2);
const flag = (name) => {
  const at = args.indexOf(name);
  return at >= 0 ? args[at + 1] : undefined;
};
const input = args.find((a, n) => !a.startsWith("--") && !["--slug", "--category"].includes(args[n - 1]));
const force = args.includes("--force");

if (!input || !xPostId(input)) {
  console.error("Usage: node scripts/news-from-x.mjs <x-post-url> [--slug my-story] [--category AI|Tech|Web3] [--force]");
  process.exit(1);
}

const post = await fetchXPost(input);
if (!post) {
  console.error("Could not load that post from X. Check that it is public and the URL is right, then try again.");
  process.exit(1);
}

const SITE = /(?:^|\/\/)(?:www\.)?spectrumweb\.co\/news\/([a-z0-9-]+)/i;
const linked = post.links.map((url) => url.match(SITE)?.[1]).find(Boolean);
const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .split("-")
    .slice(0, 8)
    .join("-");
const slug = (flag("--slug") ?? linked ?? slugify(post.text)).toLowerCase();
if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
  console.error(`"${slug}" is not a usable slug. Pass one with --slug.`);
  process.exit(1);
}

const file = new URL(`../content/news/${slug}.md`, import.meta.url);
const canonical = post.url;

if (existsSync(file)) {
  const source = readFileSync(file, "utf8");
  const current = source.match(/^x:\s*(\S+)\s*$/m)?.[1];
  if (current && xPostId(current) === post.id) {
    console.log(`content/news/${slug}.md already points at this post. Nothing to change.`);
    process.exit(0);
  }
  if (current && !force) {
    console.error(`content/news/${slug}.md already points at ${current}. Re-run with --force to replace it.`);
    process.exit(1);
  }
  const next = current ? source.replace(/^x:\s*\S+\s*$/m, `x: ${canonical}`) : source.replace(/^---\n/, `---\nx: ${canonical}\n`);
  writeFileSync(file, next);
  console.log(`Linked content/news/${slug}.md to ${canonical}`);
  console.log("Commit and push to publish. The page pulls the photos, text and engagement from the post automatically.");
  process.exit(0);
}

const WEB3 = /\b(web3|crypto|solana|ethereum|eth|sol|bitcoin|btc|blockchain|defi|nft|stablecoins?|wallets?|on-?chain|tokens?|layer ?2|l2)\b/i;
const AI = /\b(ai|a\.i\.|llms?|models?|agents?|agentic|openai|anthropic|claude|gpt|chatgpt|gemini|grok|xai|mistral|llama|deepseek|kimi|qwen|copilot|cursor|inference|reasoning)\b/i;
const text = post.text.replace(/\s*\S+\.\S+\/\S*…?/g, "").replace(/\s+/g, " ").trim();
const category = flag("--category") ?? (WEB3.test(post.text) ? "Web3" : AI.test(post.text) ? "AI" : "Tech");
const sentence = text.match(/^(.{20,110}?[.!?])(\s|$)/)?.[1] ?? text.slice(0, 100).replace(/\s+\S*$/, "");
const summary = text.length > 220 ? `${text.slice(0, 217).replace(/\s+\S*$/, "")}…` : text;
const external = post.links.filter((url) => !SITE.test(url) && !/^https?:\/\/(?:www\.)?(?:x|twitter)\.com\//i.test(url));
const cardTitle = (url) => (post.card?.url === url ? post.card.title : null);
const q = (value) => JSON.stringify(value);

// Remote timestamps are normalised to ISO, so the frontmatter date is always a plain timestamp.
const created = new Date(post.createdAt || Date.now());
const date = Number.isNaN(created.getTime()) ? new Date().toISOString() : created.toISOString();
const lines = [
  "---",
  `title: ${q(sentence.replace(/[.!?]$/, ""))}`,
  `summary: ${q(summary)}`,
  `date: ${date}`,
  `category: ${q(category)}`,
  `x: ${canonical}`,
  `tags: [${post.hashtags.map(q).join(", ")}]`,
  ...(external.length
    ? ["sources:", ...external.flatMap((url) => [`  - title: ${q(cardTitle(url) ?? new URL(url).hostname.replace(/^www\./, ""))}`, `    url: ${q(url)}`])]
    : []),
  "---",
  "",
];
writeFileSync(file, lines.join("\n"));

console.log(`Created content/news/${slug}.md (${category})`);
console.log(`Photos: ${post.photos.length}${post.video ? " + video" : ""}${post.quoted ? `, quoting @${post.quoted.author.handle}` : ""}`);
console.log("Next: tighten the title and summary, add the story body and primary sources, then commit and push.");
if (!linked) console.log(`Heads up: the post doesn't link to /news/${slug}. Add https://www.spectrumweb.co/news/${slug} in a reply so readers can click through.`);
