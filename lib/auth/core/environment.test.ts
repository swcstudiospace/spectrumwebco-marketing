import { describe, expect, it } from "vitest";
import { detectEnvironment, probeCapabilities, uaClass, type CapabilityWindow, type Environment, type InAppBrowser } from "./environment";

const IOS = (v: string, tail: string) => `Mozilla/5.0 (iPhone; CPU iPhone OS ${v} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ${tail}`;
const ANDROID_CHROME = (device: string, chrome: string, tail = "") => `Mozilla/5.0 (Linux; Android ${device}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${chrome} Mobile Safari/537.36${tail}`;

type Case = [name: string, ua: string, expected: Partial<Environment>, cls: string];

// [INFERENCE] Provenance: these strings are composed from the user agent formats each vendor documents or
// that are widely published (browser version tokens, the FBAN/FBAV, Instagram, Barcelona, trill_/musical_ly,
// LinkedInApp, Twitter for iPhone, Line, MicroMessenger, KAKAOTALK, Pinterest and MetaMaskMobile tokens). They
// were not copied from live device captures, so a row proves the matcher handles the documented shape, not
// that a given app version still sends it. Wallet browsers other than MetaMask have no sourced sample and are
// deliberately absent.
const CASES: Case[] = [
  ["iOS Safari 12", IOS("12_5_7", "Version/12.1.2 Mobile/15E148 Safari/604.1"), { os: "ios", browser: "safari", mobile: true, inApp: null, walletBrowser: null }, "ios-safari"],
  ["iOS Safari 16", IOS("16_6", "Version/16.6 Mobile/15E148 Safari/604.1"), { os: "ios", browser: "safari", inApp: null }, "ios-safari"],
  ["iOS Safari 17", IOS("17_5_1", "Version/17.5 Mobile/15E148 Safari/604.1"), { os: "ios", browser: "safari", inApp: null }, "ios-safari"],
  ["iOS Chrome", IOS("17_5", "CriOS/125.0.6422.80 Mobile/15E148 Safari/604.1"), { os: "ios", browser: "chrome", inApp: null }, "ios-chrome"],
  ["iOS Firefox", IOS("17_5", "FxiOS/126.0 Mobile/15E148 Safari/605.1.15"), { os: "ios", browser: "firefox", inApp: null }, "ios-firefox"],
  ["Android Chrome 80", ANDROID_CHROME("8.1.0; SM-J530F", "80.0.3987.162"), { os: "android", browser: "chrome", mobile: true, inApp: null }, "android-chrome"],
  ["Android Chrome 120", ANDROID_CHROME("13; Pixel 7", "120.0.0.0"), { os: "android", browser: "chrome", inApp: null }, "android-chrome"],
  [
    "Samsung Internet",
    "Mozilla/5.0 (Linux; Android 13; SAMSUNG SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/23.0 Chrome/115.0.0.0 Mobile Safari/537.36",
    { os: "android", browser: "samsung", inApp: null },
    "android-samsung",
  ],
  ["Firefox Android", "Mozilla/5.0 (Android 13; Mobile; rv:121.0) Gecko/121.0 Firefox/121.0", { os: "android", browser: "firefox", mobile: true, inApp: null }, "android-firefox"],
  ["Edge Android", ANDROID_CHROME("13; Pixel 7", "120.0.0.0", " EdgA/120.0.2210.84"), { os: "android", browser: "edge" }, "android-edge"],
  [
    "Facebook Android",
    "Mozilla/5.0 (Linux; Android 12; SM-G991B Build/SP1A.210812.016; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.144 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/443.0.0.30.109;]",
    { os: "android", inApp: "facebook" },
    "android-facebook",
  ],
  [
    "Facebook iOS",
    IOS("17_2", "Mobile/21C62 [FBAN/FBIOS;FBAV/450.0.0.38.108;FBBV/567890123;FBDV/iPhone14,5;FBMD/iPhone;FBSN/iOS;FBSV/17.2;FBSS/3;FBID/phone;FBLC/en_US;FBOP/5]"),
    { os: "ios", inApp: "facebook" },
    "ios-facebook",
  ],
  ["Messenger iOS", IOS("17_2", "Mobile/21C62 [FBAN/MessengerForiOS;FBAV/430.0.0.43.113;FBBV/530000000;FBDV/iPhone14,5]"), { inApp: "messenger" }, "ios-messenger"],
  [
    "Messenger Android",
    "Mozilla/5.0 (Linux; Android 12; SM-G991B Build/SP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.144 Mobile Safari/537.36 [FB_IAB/MESSENGER;FBAV/440.0.0.1.1;]",
    { inApp: "messenger" },
    "android-messenger",
  ],
  [
    "Instagram iOS",
    IOS("17_2", "Mobile/21C62 Instagram 315.0.0.29.109 (iPhone14,5; iOS 17_2; en_AU; en-AU; scale=3.00; 1170x2532; 538002345)"),
    { os: "ios", inApp: "instagram" },
    "ios-instagram",
  ],
  [
    "Instagram iOS ending in Safari/604.1",
    IOS("17_2", "Mobile/21C62 Instagram 315.0.0.29.109 (iPhone14,5; iOS 17_2; en_AU; en-AU; scale=3.00; 1170x2532; 538002345) Safari/604.1"),
    { os: "ios", inApp: "instagram" },
    "ios-instagram",
  ],
  [
    "Instagram Android",
    ANDROID_CHROME("13; Pixel 7", "120.0.0.0", " Instagram 315.0.0.29.109 Android (33/13; 420dpi; 1080x2400; Google/google; Pixel 7; panther; panther; en_AU; 538002345)"),
    { os: "android", inApp: "instagram" },
    "android-instagram",
  ],
  ["Threads", IOS("17_2", "Mobile/21C62 Barcelona 312.0.0.14.101 (iPhone14,5; iOS 17_2; en_AU; en-AU; scale=3.00; 1170x2532; 600000000)"), { inApp: "threads" }, "ios-threads"],
  [
    "TikTok",
    "Mozilla/5.0 (Linux; Android 12; SM-A525F Build/SP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/114.0.5735.131 Mobile Safari/537.36 trill_2023102050 JsSdk/1.0 NetType/WIFI Channel/googleplay AppName/musical_ly app_version/32.0.5 BytedanceWebview/d8a21c6",
    { os: "android", inApp: "tiktok" },
    "android-tiktok",
  ],
  ["Snapchat", IOS("17_2", "Mobile/15E148 Snapchat/12.70.0.35 (like Safari/604.1)"), { os: "ios", inApp: "snapchat" }, "ios-snapchat"],
  ["LinkedIn", IOS("17_2", "Mobile/15E148 [LinkedInApp]/9.29.5683"), { inApp: "linkedin" }, "ios-linkedin"],
  ["X on iPhone", IOS("17_2", "Mobile/15E148 Twitter for iPhone/10.20"), { os: "ios", inApp: "x" }, "ios-x"],
  ["Line", IOS("16_6", "Mobile/15E148 Safari Line/13.9.0"), { inApp: "line" }, "ios-line"],
  [
    "WeChat",
    ANDROID_CHROME("12; M2012K11AG", "107.0.5304.141", " XWEB/1070049 MMWEBSDK/20230701 MMWEBID/1234 MicroMessenger/8.0.44.2502(0x28002C3B) WeChat/arm64 Weixin NetType/WIFI Language/en ABI/arm64"),
    { inApp: "wechat" },
    "android-wechat",
  ],
  ["KakaoTalk", IOS("17_2", "Mobile/15E148 KAKAOTALK 10.5.7"), { inApp: "kakao" }, "ios-kakao"],
  ["Pinterest", IOS("17_2", "Mobile/15E148 [Pinterest/iOS]"), { inApp: "pinterest" }, "ios-pinterest"],
  [
    "Android WebView",
    "Mozilla/5.0 (Linux; Android 10; SM-A105F Build/QP1A.190711.020; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/83.0.4103.106 Mobile Safari/537.36",
    { os: "android", inApp: "android_webview", walletBrowser: null },
    "android-android_webview",
  ],
  ["iOS WKWebView", IOS("16_6", "Mobile/15E148"), { os: "ios", inApp: "ios_webview", walletBrowser: null }, "ios-ios_webview"],
  ["MetaMask on iOS", IOS("17_2", "Mobile/15E148 MetaMaskMobile"), { os: "ios", inApp: "ios_webview", walletBrowser: "metamask" }, "ios-ios_webview"],
  [
    "MetaMask on Android",
    "Mozilla/5.0 (Linux; Android 13; Pixel 7 Build/TQ3A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.144 Mobile Safari/537.36 MetaMaskMobile",
    { os: "android", inApp: "android_webview", walletBrowser: "metamask" },
    "android-android_webview",
  ],
  [
    "Desktop Chrome",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    { os: "other", browser: "chrome", mobile: false, inApp: null, walletBrowser: null },
    "other-chrome",
  ],
  ["Desktop Safari", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15", { os: "other", browser: "safari", mobile: false, inApp: null }, "other-safari"],
];

const OPEN: Environment = { os: "other", browser: "other", mobile: false, inApp: null, walletBrowser: null };

describe("detectEnvironment", () => {
  it.each(CASES)("%s", (_name, ua, expected, cls) => {
    const env = detectEnvironment(ua);
    expect(env).toMatchObject(expected);
    expect(uaClass(env)).toBe(cls);
  });

  it("covers every in-app browser value", () => {
    const seen = new Set(CASES.map(([, ua]) => detectEnvironment(ua).inApp));
    const all: InAppBrowser[] = ["facebook", "messenger", "instagram", "threads", "tiktok", "snapchat", "linkedin", "x", "line", "wechat", "kakao", "pinterest", "android_webview", "ios_webview"];
    for (const value of all) expect(seen.has(value)).toBe(true);
  });

  it("does not report Messenger as Facebook", () => {
    expect(detectEnvironment(IOS("17_2", "Mobile/21C62 [FBAN/MessengerForiOS;FBAV/430.0.0.43.113]")).inApp).toBe("messenger");
  });

  it("fails open on empty, missing and odd user agents", () => {
    for (const ua of ["", undefined, null, "curl/8.4.0", "\u0000\u0001\u0002\n\t".repeat(50)]) expect(detectEnvironment(ua)).toEqual(OPEN);
    expect(uaClass(OPEN)).toBe("other-other");
  });

  it("caps its input and stays fast on a very long string", () => {
    const started = performance.now();
    const env = detectEnvironment(`${"a".repeat(20_000)} Instagram`);
    expect(performance.now() - started).toBeLessThan(50);
    expect(env.inApp).toBeNull();
  });

  it("produces log classes with no digit, space or raw user agent text", () => {
    for (const [, ua] of CASES) expect(uaClass(detectEnvironment(ua))).toMatch(/^[a-z_-]+$/);
  });
});

function fakeStorage(fail = false): NonNullable<CapabilityWindow["localStorage"]> {
  const data: Record<string, string> = {};
  return {
    getItem: (key) => data[key] ?? null,
    setItem(key, value) {
      if (fail) throw new Error("QuotaExceededError");
      data[key] = value;
    },
    removeItem: (key) => void delete data[key],
  };
}

describe("probeCapabilities", () => {
  const full: CapabilityWindow = {
    isSecureContext: true,
    fetch() {},
    URL: class {},
    TextEncoder: class {},
    BigInt() {},
    crypto: { subtle: {} },
    navigator: { cookieEnabled: true },
    localStorage: fakeStorage(),
    sessionStorage: fakeStorage(),
  };

  it("reports everything present", () => {
    expect(probeCapabilities(full)).toEqual({ secureContext: true, fetch: true, url: true, textEncoder: true, cryptoSubtle: true, localStorage: true, sessionStorage: true, cookies: true, bigint: true });
  });

  it("reports a plain-http page without crypto.subtle", () => {
    expect(probeCapabilities({ ...full, isSecureContext: false, crypto: {} })).toMatchObject({ secureContext: false, cryptoSubtle: false, fetch: true, localStorage: true });
  });

  it("reports a store that throws on write as unavailable", () => {
    expect(probeCapabilities({ ...full, localStorage: fakeStorage(true) })).toMatchObject({ localStorage: false, sessionStorage: true });
  });

  it("reports an old, locked-down browser without throwing", () => {
    const hostile: CapabilityWindow = {
      isSecureContext: false,
      get localStorage(): never {
        throw new DOMException("denied", "SecurityError");
      },
      sessionStorage: fakeStorage(true),
      navigator: { cookieEnabled: false },
    };
    expect(probeCapabilities(hostile)).toEqual({
      secureContext: false,
      fetch: false,
      url: false,
      textEncoder: false,
      cryptoSubtle: false,
      localStorage: false,
      sessionStorage: false,
      cookies: false,
      bigint: false,
    });
  });
});
