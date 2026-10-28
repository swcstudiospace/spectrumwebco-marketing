import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const mingRoot = join(dirname(fileURLToPath(import.meta.url)), "../docs/ming");

describe("Ming what-we-build boundaries", () => {
  it("includes general software product work alongside SI and Web3", () => {
    const text = readFileSync(join(mingRoot, "01-what-we-build.md"), "utf8");
    expect(text).toMatch(/software product work of any kind/);
    expect(text).toContain("products of any kind");
  });
});
