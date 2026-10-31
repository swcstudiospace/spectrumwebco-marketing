import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { home, services } from "./content";
import { readDocument } from "./ming-kb";

const mingRoot = join(dirname(fileURLToPath(import.meta.url)), "../docs/ming");

describe("Ming what-we-build boundaries", () => {
  it("serves the public build categories and monthly services, including general software work", async () => {
    const text = await readDocument("01-what-we-build", mingRoot);
    if (text === null) throw new Error("what-we-build knowledge document missing");
    // Category and service names are shared product data; their descriptions
    // can be edited without changing Ming's supported-work contract.
    const labels = text.split("\n").filter((line) => line.startsWith("- ")).map((line) => line.slice(2).split(":")[0]);
    expect(labels).toEqual(expect.arrayContaining(home.build.items.map((item) => item.title)));
    expect(labels).toEqual(expect.arrayContaining(services.items.map((item) => item.name)));
  });
});
