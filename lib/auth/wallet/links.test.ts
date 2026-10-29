import { describe, expect, it } from "vitest";
import { backpackLink, coinbaseLink, landingUrl, metamaskLink, okxLink, phantomLink, solflareLink, trustLink, walletLinkOrigin, type Chain } from "./links";

const ORIGIN = "https://www.spectrumweb.co";
const args = (next = "/account", chain: Chain = "ethereum") => ({ origin: ORIGIN, next, chain });

describe("walletLinkOrigin", () => {
  it("returns only the origin of an https URL", () => {
    expect(walletLinkOrigin("https://www.spectrumweb.co/some/path?x=1#y")).toBe("https://www.spectrumweb.co");
    expect(walletLinkOrigin("https://www.spectrumweb.co:8443")).toBe("https://www.spectrumweb.co:8443");
  });

  it("accepts plain http on loopback only", () => {
    expect(walletLinkOrigin("http://127.0.0.1:3510")).toBe("http://127.0.0.1:3510");
    expect(walletLinkOrigin("http://localhost:3000")).toBe("http://localhost:3000");
    expect(() => walletLinkOrigin("http://www.spectrumweb.co")).toThrow();
    expect(() => walletLinkOrigin("http://127.0.0.1.evil.example")).toThrow();
  });

  it.each(["javascript:alert(1)", "ftp://www.spectrumweb.co", "data:text/html,x", "not a url", ""])("rejects %j", (raw) => {
    expect(() => walletLinkOrigin(raw)).toThrow();
  });
});

describe("landingUrl", () => {
  it("lands on the login page with the wallet flag and the encoded return path", () => {
    const url = new URL(landingUrl(ORIGIN, "/account?tab=keys&x=1"));
    expect(url.origin).toBe(ORIGIN);
    expect(url.pathname).toBe("/login");
    expect(url.searchParams.get("next")).toBe("/account?tab=keys&x=1");
    expect(url.searchParams.get("wallet")).toBe("1");
  });

  it.each(["//evil.example", "/\\evil.example", "https://evil.example", "/ok\r\nSet-Cookie: a=b", "javascript:alert(1)", "", "/a\tb", `/${"a".repeat(600)}`])(
    "turns the unsafe return path %j into the default",
    (next) => {
      const url = new URL(landingUrl(ORIGIN, next));
      expect(url.origin).toBe(ORIGIN);
      expect(url.searchParams.get("next")).toBe("/account");
    },
  );
});

describe("the open-in-wallet templates", () => {
  const target = new URL(landingUrl(ORIGIN, "/account"));

  it("MetaMask appends the landing URL without its scheme", () => {
    const url = new URL(metamaskLink(args()));
    expect(url.host).toBe("link.metamask.io");
    expect(url.pathname.startsWith("/dapp/www.spectrumweb.co/login")).toBe(true);
    expect(metamaskLink(args())).not.toContain("https://www.spectrumweb.co");
    expect(`https://${metamaskLink(args()).split("/dapp/")[1]}`).toBe(target.href);
  });

  it("Coinbase Wallet passes the landing URL as cb_url", () => {
    const url = new URL(coinbaseLink(args()));
    expect(url.host).toBe("go.cb-w.com");
    expect(url.pathname).toBe("/dapp");
    expect(url.searchParams.get("cb_url")).toBe(target.href);
  });

  it("Trust uses the Ether coin id for Ethereum and the Solana one for Solana", () => {
    const eth = new URL(trustLink(args("/account", "ethereum")));
    const sol = new URL(trustLink(args("/account", "solana")));
    expect(eth.host).toBe("link.trustwallet.com");
    expect(eth.pathname).toBe("/open_url");
    expect(eth.searchParams.get("coin_id")).toBe("60");
    expect(sol.searchParams.get("coin_id")).toBe("501");
    expect(eth.searchParams.get("url")).toBe(target.href);
    expect(sol.searchParams.get("url")).toBe(target.href);
  });

  it.each([
    ["Phantom", phantomLink, "phantom.com", "/ul/browse/"],
    ["Solflare", solflareLink, "solflare.com", "/ul/v1/browse/"],
    ["Backpack", backpackLink, "backpack.app", "/ul/v1/browse/"],
  ] as const)("%s puts the encoded landing URL in the path and the origin in ref", (_name, build, host, prefix) => {
    const href = build(args("/account", "solana"));
    const url = new URL(href);
    expect(url.host).toBe(host);
    expect(url.pathname.startsWith(prefix)).toBe(true);
    expect(decodeURIComponent(url.pathname.slice(prefix.length))).toBe(target.href);
    expect(url.searchParams.get("ref")).toBe(ORIGIN);
    // The target is one path segment: its own slashes and ampersands must not leak into the structure.
    expect(url.pathname.slice(prefix.length)).not.toMatch(/[/?&]/);
  });

  it("OKX encodes the target inside the okx:// URL and the whole URL once more", () => {
    const url = new URL(okxLink(args()));
    expect(url.host).toBe("web3.okx.com");
    expect(url.pathname).toBe("/download");
    const inner = url.searchParams.get("deeplink") ?? "";
    expect(inner.startsWith("okx://wallet/dapp/url?dappUrl=")).toBe(true);
    // One decode (searchParams) exposed the first layer; a second yields the plain landing URL.
    expect(decodeURIComponent(inner.slice("okx://wallet/dapp/url?dappUrl=".length))).toBe(target.href);
    expect(new URL(inner).searchParams.get("dappUrl")).toBe(target.href);
  });

  it("keeps a hostile return path from changing any link target", () => {
    for (const build of [metamaskLink, coinbaseLink, trustLink, phantomLink, solflareLink, backpackLink, okxLink]) {
      const hostile = build(args("//evil.example/x"));
      const safe = build(args("/account"));
      expect(hostile).toBe(safe);
      expect(hostile).not.toContain("evil.example");
    }
  });

  it("builds loopback links for the e2e build", () => {
    const local = { origin: "http://127.0.0.1:3510", next: "/account", chain: "ethereum" as const };
    expect(new URL(coinbaseLink(local)).searchParams.get("cb_url")).toBe("http://127.0.0.1:3510/login?next=%2Faccount&wallet=1");
    expect(metamaskLink(local)).toContain("/dapp/127.0.0.1:3510/login");
  });
});
