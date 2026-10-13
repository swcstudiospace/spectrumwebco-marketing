import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { PREFERENCE_CHANNELS } from "@/convex/lib/draft";

// The PAL script runs on import (top-level await, argv handling, main()),
// so these guards read it as text and evaluate single AST nodes, never the
// module. Analog: app/api/tavus/tools/voice-followup/route.test.ts.
const readScript = () => {
  const file = path.join(process.cwd(), "scripts", "tavus-pal.mjs");
  const text = readFileSync(file, "utf8");
  return { text, source: ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS) };
};

const findVariable = (source: ts.SourceFile, name: string) => {
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name) && declaration.name.text === name) return declaration;
    }
  }
  throw new Error(`${name} definition missing`);
};

describe("tavus-pal.mjs prompt and conferencing (source scan)", () => {
  it("describes the in-video room in the overlays section", () => {
    const { source } = readScript();
    const declaration = findVariable(source, "overlaysSection");
    if (!declaration.initializer || !ts.isNoSubstitutionTemplateLiteral(declaration.initializer)) {
      throw new Error("overlaysSection literal missing");
    }
    const body = declaration.initializer.text;
    expect(body).toContain("## Overlays");
    expect(body).toContain(
      "Inside your video the visitor sees a whiteboard with the draft diagram, a deck and a call agenda",
    );
    expect(body).toContain("never claim something is on screen before it is");
    expect(body).toContain("never read a URL aloud");
    expect(body).not.toContain("Beside your video");
  });

  it("shows the overlays section only on the meet profile", () => {
    const { source } = readScript();
    const declaration = findVariable(source, "systemPrompt");
    if (!declaration.initializer || !ts.isTemplateExpression(declaration.initializer)) {
      throw new Error("systemPrompt template missing");
    }
    const template = declaration.initializer;
    const literals = [template.head.text, ...template.templateSpans.map((span) => span.literal.text)].join("");
    expect(literals).not.toContain("Overlays");
    const overlaysSpans = template.templateSpans
      .map((span) => span.expression.getText(source))
      .filter((span) => span.includes("overlaysSection"));
    expect(overlaysSpans).toEqual(['outbound ? "" : overlaysSection']);
  });

  it("carries no conferencing identity or env switches", () => {
    const { text } = readScript();
    expect(text).not.toMatch(/tavusinvite/i);
    expect(text).not.toContain("TAVUS_CONFERENCING");
    expect(text).not.toContain("TAVUS_INVITE_ALLOWLIST");
  });

  it("keeps both dry-run prompts within the 5,000-token budget", () => {
    // The script's own chars/4 estimate is the source of truth; --skip-documents
    // keeps the dry run offline, and a keyless env keeps it from reaching Tavus.
    const env = { ...process.env };
    for (const key of Object.keys(env)) {
      if (key.startsWith("TAVUS_")) delete env[key];
    }
    for (const args of [["--dry-run", "--skip-documents"], ["--dry-run", "--skip-documents", "--outbound"]]) {
      const output = execFileSync("node", ["scripts/tavus-pal.mjs", ...args], {
        cwd: process.cwd(),
        env,
        encoding: "utf8",
        timeout: 120_000,
      });
      const match = output.match(/System prompt:\s+(\d+)\s+characters,\s+about\s+(\d+)\s+tokens/);
      if (!match) throw new Error(`budget line missing for ${args.join(" ")}`);
      expect(Number(match[2])).toBeLessThanOrEqual(5000);
    }
  });

  it("dry-runs both profiles with no conferencing layer even with the old switches set, and the overlays only on meet", () => {
    // The removed switches are set on purpose: a script that still read them
    // would put a conferencing identity back into the PAL it builds.
    const env = { ...process.env };
    for (const key of Object.keys(env)) {
      if (key.startsWith("TAVUS_")) delete env[key];
    }
    env.TAVUS_CONFERENCING = "on";
    env.TAVUS_CONFERENCING_USERNAME = "spectrumweb-ming";
    env.TAVUS_INVITE_ALLOWLIST = "hello@spectrumwebco.com.au";
    for (const outbound of [false, true]) {
      const args = ["scripts/tavus-pal.mjs", "--dry-run", "--skip-documents", ...(outbound ? ["--outbound"] : [])];
      const output = execFileSync("node", args, { cwd: process.cwd(), env, encoding: "utf8", timeout: 120_000 });
      const prompt = output.slice(0, output.indexOf("\n--- greeting"));
      const palStart = output.indexOf("--- pal (system_prompt above)\n");
      if (palStart < 0) throw new Error(`pal section missing for ${args.join(" ")}`);
      const palText = output.slice(palStart).split("\n").slice(1).join("\n");
      const pal: unknown = JSON.parse(palText.slice(0, palText.indexOf("\n--- ")));
      if (!pal || typeof pal !== "object" || !("layers" in pal) || !pal.layers || typeof pal.layers !== "object") {
        throw new Error("pal layers missing");
      }
      expect(Object.keys(pal.layers)).not.toContain("conferencing");
      expect(output).not.toMatch(/tavusinvite/i);
      expect(output).not.toContain("spectrumweb-ming");
      expect(output).not.toContain("Room identity");
      expect(prompt).not.toContain("Beside your video");
      if (outbound) {
        expect(prompt).not.toContain("## Overlays");
      } else {
        expect(prompt).toContain(
          "## Overlays\nInside your video the visitor sees a whiteboard with the draft diagram, a deck and a call agenda",
        );
      }
    }
  });

  it("resolves the knowledge base from the script location, not the cwd", () => {
    // The offline dry run cannot observe the docs dir (with --skip-documents
    // it prints "skipped"; without it fetches over the network), so this pins
    // the fix structurally: every listDocuments call must pass an explicit
    // dir, since the bare default reads <cwd>/docs/ming.
    const { source, text } = readScript();
    const calls: ts.CallExpression[] = [];
    const visit = (node: ts.Node): void => {
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "listDocuments") {
        calls.push(node);
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
    expect(calls.length).toBeGreaterThan(0);
    for (const call of calls) expect(call.arguments.length).toBe(1);
    expect(text).toContain('fileURLToPath(new URL("../docs/ming/", import.meta.url))');
  });

  it("offers exactly the PREFERENCE_CHANNELS the mutation accepts", () => {
    // Ordered: Ming offers the channels in this order, and the mutation and
    // route refuse anything outside PREFERENCE_CHANNELS.
    const { source } = readScript();
    let preferenceTool: ts.ObjectLiteralExpression | undefined;
    for (const statement of source.statements) {
      if (!ts.isVariableStatement(statement)) continue;
      for (const declaration of statement.declarationList.declarations) {
        if (!ts.isIdentifier(declaration.name) || declaration.name.text !== "meetingTools") continue;
        if (!declaration.initializer || !ts.isArrayLiteralExpression(declaration.initializer)) continue;
        for (const element of declaration.initializer.elements) {
          if (!ts.isCallExpression(element) || !ts.isIdentifier(element.expression) || element.expression.text !== "midCallTool") {
            continue;
          }
          const spec = element.arguments[0];
          if (!spec || !ts.isObjectLiteralExpression(spec)) continue;
          if (
            spec.properties.some(
              (property) =>
                ts.isPropertyAssignment(property) &&
                property.name.getText(source) === "name" &&
                ts.isStringLiteral(property.initializer) &&
                property.initializer.text === "swc_followup_preference",
            )
          ) {
            preferenceTool = spec;
          }
        }
      }
    }
    if (!preferenceTool) throw new Error("swc_followup_preference tool missing");
    const properties = preferenceTool.properties.find(
      (property) => ts.isPropertyAssignment(property) && property.name.getText(source) === "properties",
    );
    if (!properties || !ts.isPropertyAssignment(properties) || !ts.isObjectLiteralExpression(properties.initializer)) {
      throw new Error("followup-preference properties missing");
    }
    const channel = properties.initializer.properties.find(
      (property) => ts.isPropertyAssignment(property) && property.name.getText(source) === "channel",
    );
    if (!channel || !ts.isPropertyAssignment(channel) || !ts.isObjectLiteralExpression(channel.initializer)) {
      throw new Error("followup-preference channel missing");
    }
    const values = channel.initializer.properties.find(
      (property) => ts.isPropertyAssignment(property) && property.name.getText(source) === "enum",
    );
    if (!values || !ts.isPropertyAssignment(values) || !ts.isArrayLiteralExpression(values.initializer)) {
      throw new Error("followup-preference channel enum missing");
    }
    const channels = values.initializer.elements.map((element) => {
      if (!ts.isStringLiteral(element)) throw new Error("channel enum carries a non-string entry");
      return element.text;
    });
    expect(channels).toEqual([...PREFERENCE_CHANNELS]);
  });
});
