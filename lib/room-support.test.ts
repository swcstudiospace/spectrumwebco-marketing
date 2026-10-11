import { afterEach, describe, expect, it } from "vitest";
import { canJoinInBrowser, JOIN_COPY } from "./room-support";

// globalThis carries no window field in the node test env; widen once so the tests can drive the capability gate.
const testGlobal = globalThis as typeof globalThis & { window?: unknown };

describe("canJoinInBrowser", () => {
  afterEach(() => {
    delete testGlobal.window;
  });

  it("stays on the join path during server render", () => {
    expect(typeof window).toBe("undefined");
    expect(canJoinInBrowser()).toBe(true);
  });

  it("refuses a browser without WebRTC", () => {
    testGlobal.window = {};
    expect(canJoinInBrowser()).toBe(false);
  });

  it("refuses a browser without camera access", () => {
    testGlobal.window = {
      RTCPeerConnection: function () {},
      navigator: {},
    };
    expect(canJoinInBrowser()).toBe(false);
  });

  it("joins a browser with WebRTC and camera access", () => {
    testGlobal.window = {
      RTCPeerConnection: function () {},
      navigator: { mediaDevices: { getUserMedia: async () => ({}) } },
    };
    expect(canJoinInBrowser()).toBe(true);
  });
});

describe("JOIN_COPY", () => {
  it("heads the finished state at the transcript with a rebook path", () => {
    expect(JOIN_COPY.over.title).toBe("This call has finished.");
    expect(JOIN_COPY.over.body).toContain("transcript below");
    expect(JOIN_COPY.over.action).toContain("Book");
  });

  it("heads the unsupported state at a supported browser with notes still working", () => {
    expect(JOIN_COPY.unsupported.title).toBe("Your browser can't join the call.");
    expect(JOIN_COPY.unsupported.body).toMatch(/Chrome, Safari or Firefox/);
    expect(JOIN_COPY.unsupported.body).toContain("phone or laptop");
    expect(JOIN_COPY.unsupported.body).toContain("draft notes below still work");
  });
});
