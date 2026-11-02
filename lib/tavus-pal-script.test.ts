import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { PREFERENCE_CHANNELS } from "@/convex/lib/draft";
import { dryRunArgs, offlineEnv, PROMPT_TOKEN_LIMIT, promptTokens } from "./preflight";

type MeetingTool = { name?: unknown; parameters?: { properties?: { channel?: { enum?: unknown } } } };

// The dry run prints each meeting tool as pretty JSON under "--- meeting tools".
// A top-level object closes on a line that holds only "}".
const meetingToolsFrom = (output: string): MeetingTool[] => {
  const header = "--- meeting tools\n";
  const start = output.indexOf(header);
  if (start < 0) throw new Error("meeting tools section missing");
  const section = output.slice(start + header.length, output.indexOf("\n--- capabilities", start));
  const tools: MeetingTool[] = [];
  let chunk = "";
  for (const line of section.split("\n")) {
    chunk += `${line}\n`;
    if (line !== "}") continue;
    tools.push(JSON.parse(chunk) as MeetingTool);
    chunk = "";
  }
  return tools;
};

describe("tavus-pal.mjs dry-run contracts", () => {
  it("keeps both dry-run prompts under the 5,000-token budget", () => {
    // The script's own chars/4 estimate is the source of truth; --skip-documents
    // keeps the dry run offline, and a keyless env keeps it from reaching Tavus.
    const env = offlineEnv(process.env);
    for (const outbound of [false, true]) {
      const args = dryRunArgs(outbound);
      const output = execFileSync("node", args, {
        cwd: process.cwd(),
        env,
        encoding: "utf8",
        timeout: 120_000,
        maxBuffer: 16 * 1024 * 1024,
      });
      const tokens = promptTokens(output);
      if (tokens === null) throw new Error(`budget line missing for ${args.join(" ")}`);
      expect(tokens).toBeLessThan(PROMPT_TOKEN_LIMIT);
    }
  });

  it("omits the conferencing provider layer for both profiles even with the old switches set", () => {
    // The removed switches are set on purpose: a script that still read them
    // would put a conferencing identity back into the PAL it builds.
    const env = offlineEnv(process.env);
    env.TAVUS_CONFERENCING = "on";
    env.TAVUS_CONFERENCING_USERNAME = "spectrumweb-ming";
    env.TAVUS_INVITE_ALLOWLIST = "hello@spectrumwebco.com.au";
    for (const outbound of [false, true]) {
      const args = dryRunArgs(outbound);
      const output = execFileSync("node", args, { cwd: process.cwd(), env, encoding: "utf8", timeout: 120_000, maxBuffer: 16 * 1024 * 1024 });
      const palStart = output.indexOf("--- pal (system_prompt above)\n");
      if (palStart < 0) throw new Error(`pal section missing for ${args.join(" ")}`);
      const palText = output.slice(palStart).split("\n").slice(1).join("\n");
      const pal: unknown = JSON.parse(palText.slice(0, palText.indexOf("\n--- ")));
      if (!pal || typeof pal !== "object" || !("layers" in pal) || !pal.layers || typeof pal.layers !== "object") {
        throw new Error("pal layers missing");
      }
      expect(Object.keys(pal.layers)).not.toContain("conferencing");
    }
  });

  it("offers exactly the PREFERENCE_CHANNELS the mutation accepts", () => {
    // Read from the dry run's own meeting-tool output, the list Ming is offered.
    // The mutation and route refuse anything outside PREFERENCE_CHANNELS.
    const env = offlineEnv(process.env);
    const output = execFileSync("node", dryRunArgs(false), { cwd: process.cwd(), env, encoding: "utf8", timeout: 120_000, maxBuffer: 16 * 1024 * 1024 });
    const preference = meetingToolsFrom(output).find((tool) => tool.name === "swc_followup_preference");
    expect(preference?.parameters?.properties?.channel?.enum).toEqual([...PREFERENCE_CHANNELS]);
  });
});
