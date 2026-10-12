import { readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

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
});
