import { describe, expect, it } from "vitest";
import { GET } from "./route";

describe("login maintenance route", () => {
  it("answers 503 with a retry hint, not a blank page", async () => {
    const res = GET();
    expect(res.status).toBe(503);
    expect(res.headers.get("retry-after")).toBe("60");
    expect(await res.text()).toContain("Try again");
  });
});
