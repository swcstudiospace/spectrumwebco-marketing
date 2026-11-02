import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { tsImport } from "tsx/esm/api";

const { VOICE_AGENT_NAME, voiceAgentInstructions, voiceAgentReady, voiceAgentSession, voiceAgentTools } =
  await tsImport("../lib/voice-agent.ts", import.meta.url);
const { VOICE_PROMPT_TOKEN_LIMIT } = await tsImport("../lib/preflight.ts", import.meta.url);

const flags = new Set(process.argv.slice(2));
const dryRun = flags.has("--dry-run");
const check = flags.has("--check");
const kbDir = fileURLToPath(new URL("../docs/ming/", import.meta.url));

if (!dryRun && !check) {
  console.error(
    [
      "Usage: node scripts/voice-agent.mjs --dry-run",
      "       node scripts/voice-agent.mjs --check",
      "Both run with no credentials. --check exits 1 if the call flow, checklist or token budget is missing.",
      "Live collection upload waits for XAI_API_KEY and XAI_COLLECTION_ID. This script does not call xAI.",
    ].join("\n"),
  );
  process.exit(1);
}

const knowledgeFiles = readdirSync(kbDir)
  .filter((name) => name.endsWith(".md"))
  .sort();
const instructions = voiceAgentInstructions("Ada", "intake");
const session = voiceAgentSession({ name: "Ada", topic: "intake", collectionId: process.env.XAI_COLLECTION_ID?.trim() || "" });
const ready = voiceAgentReady(instructions);

console.log(`profile: phone`);
console.log(`agent_name: ${VOICE_AGENT_NAME}`);
console.log(instructions);
console.log("\n--- tools");
for (const tool of voiceAgentTools("")) console.log(tool.name);
console.log("\n--- knowledge documents (docs/ming, upload later)");
for (const name of knowledgeFiles) console.log(name);
console.log(session.tools.some((tool) => tool.type === "file_search") ? "\nfile_search: attached from XAI_COLLECTION_ID" : "\nfile_search: not attached (set XAI_COLLECTION_ID when the collection exists)");
console.log(`\nSystem prompt: ${instructions.length} characters, about ${ready.tokens} tokens (phone agent stays under ${VOICE_PROMPT_TOKEN_LIMIT}).`);

if (check && !ready.ok) {
  console.error(`FAIL voice-agent check: ${ready.missing.join(", ") || "token budget"} (${ready.tokens})`);
  process.exit(1);
}
if (check && knowledgeFiles.length < 5) {
  console.error("FAIL voice-agent check: knowledge corpus is missing");
  process.exit(1);
}
process.exit(0);
