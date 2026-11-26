import { describe, expect, it } from "vitest";
import { EVM_ORDER, EXCLUDED_HEADING, EXCLUDED_REASON_COPY, REGISTRY, SOLANA_ORDER, entryById, excluded, matchDetected, registryLinks } from "./registry";

const ORIGIN = "https://www.spectrumweb.co";

// OKX nests two encodings inside the one the landing URL already carries.
function decodeFully(value: string): string {
  let current = value;
  for (let i = 0; i < 4; i++) current = decodeURIComponent(current);
  return current;
}

describe("registry data", () => {
  it("has unique ids and monograms", () => {
    expect(new Set(REGISTRY.map((e) => e.id)).size).toBe(REGISTRY.length);
    expect(new Set(REGISTRY.map((e) => e.monogram)).size).toBe(REGISTRY.length);
  });

  it("lists in each curated order only wallets that serve that chain", () => {
    for (const id of EVM_ORDER) expect(entryById(id)?.chains).toContain("ethereum");
    for (const id of SOLANA_ORDER) expect(entryById(id)?.chains).toContain("solana");
  });

  it("gives every wallet that has a builder a builder for each chain it lists", () => {
    for (const entry of REGISTRY) {
      if (!entry.link) continue;
      expect(Object.keys(entry.link).sort()).toEqual([...entry.chains].sort());
    }
  });

  it("keeps offered and excluded wallets apart and gives every exclusion a reason", () => {
    const offered = new Set<string>(REGISTRY.map((e) => e.id));
    for (const item of excluded) {
      expect(offered.has(item.id)).toBe(false);
      expect(item.reason).toMatch(/^[a-z_]+$/);
    }
    expect(excluded.map((e) => e.id)).toEqual(expect.arrayContaining(["exodus", "rabby", "glow", "safe", "brave"]));
  });

  it("gives every excluded reason a non-empty plain-language copy (EC-12 empty state)", () => {
    for (const item of excluded) {
      const copy = EXCLUDED_REASON_COPY[item.reason];
      expect(copy, item.id).toBeTruthy();
      expect(copy.trim().length).toBeGreaterThan(0);
      expect(copy).not.toMatch(/no wallet found/i);
    }
  });

  it("qualifies the excluded heading as app-link-only, because Brave and Rabby are offered when injected", () => {
    // The detected path (detect.ts) offers Brave and Rabby as buttons when injected, so an unqualified
    // "Not offered here:" contradicts the same sheet. The only true disclaimer is the app-link one.
    expect(EXCLUDED_HEADING).toBe("Not offered as an app link:");
    expect(EXCLUDED_HEADING).not.toBe("Not offered here:");
    expect(excluded.map((e) => e.id)).toEqual(expect.arrayContaining(["brave", "rabby"]));
  });
});

describe("registryLinks", () => {
  it("returns the curated Ethereum links in order and skips wallets without a documented link", () => {
    const links = registryLinks("ethereum", ORIGIN, "/account");
    expect(links.map((l) => l.entry.id)).toEqual(["metamask", "coinbase", "trust", "okx"]);
  });

  it("returns the curated Solana links in order", () => {
    expect(registryLinks("solana", ORIGIN, "/account").map((l) => l.entry.id)).toEqual(["phantom", "solflare", "backpack", "trust", "okx"]);
  });

  it("builds every href on the canonical origin", () => {
    for (const chain of ["ethereum", "solana"] as const) {
      for (const { href } of registryLinks(chain, ORIGIN, "/account")) {
        const url = new URL(href);
        expect(url.protocol).toBe("https:");
        expect(decodeFully(href)).toContain("www.spectrumweb.co/login?next=/account&wallet=1");
      }
    }
  });

  it("never lets a return path change the targets", () => {
    const safe = registryLinks("solana", ORIGIN, "/account").map((l) => l.href);
    expect(registryLinks("solana", ORIGIN, "//evil.example").map((l) => l.href)).toEqual(safe);
  });
});

describe("matchDetected", () => {
  it("maps an announced rdns to the registry entry, ignoring case", () => {
    expect(matchDetected({ rdns: "io.metamask" })).toBe("metamask");
    expect(matchDetected({ rdns: "COM.COINBASE.WALLET" })).toBe("coinbase");
    expect(matchDetected({ rdns: "com.example.unknown" })).toBeNull();
  });

  it("lets a more specific flag beat the isMetaMask that Coinbase, Phantom and Trust also set", () => {
    expect(matchDetected({ flags: ["isMetaMask", "isCoinbaseWallet"] })).toBe("coinbase");
    expect(matchDetected({ flags: ["isMetaMask", "isPhantom"] })).toBe("phantom");
    expect(matchDetected({ flags: ["isMetaMask", "isTrust"] })).toBe("trust");
    expect(matchDetected({ flags: ["isMetaMask"] })).toBe("metamask");
  });

  it("does not call Brave or Rabby MetaMask", () => {
    expect(matchDetected({ flags: ["isMetaMask", "isBraveWallet"] })).toBeNull();
    expect(matchDetected({ flags: ["isMetaMask", "isRabby"] })).toBeNull();
  });

  it("falls back to an exact name, for Wallet Standard wallets", () => {
    expect(matchDetected({ name: "Solflare" })).toBe("solflare");
    expect(matchDetected({ name: " backpack " })).toBe("backpack");
    expect(matchDetected({ name: "Totally Real Phantom" })).toBeNull();
  });

  it("is only a naming aid: an unknown wallet stays unknown whatever it claims", () => {
    expect(matchDetected({})).toBeNull();
    expect(matchDetected({ rdns: "", flags: [], name: "" })).toBeNull();
  });
});
