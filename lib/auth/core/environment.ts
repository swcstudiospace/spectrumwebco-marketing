export type OsClass = "ios" | "android" | "other";
export type BrowserClass = "safari" | "chrome" | "samsung" | "firefox" | "edge" | "opera" | "other";
export type InAppBrowser =
  | "facebook"
  | "messenger"
  | "instagram"
  | "threads"
  | "tiktok"
  | "snapchat"
  | "linkedin"
  | "x"
  | "line"
  | "wechat"
  | "kakao"
  | "pinterest"
  | "android_webview"
  | "ios_webview";

export type Environment = {
  os: OsClass;
  browser: BrowserClass;
  mobile: boolean;
  // An embedded browser (social app, generic WebView). Google refuses OAuth inside these.
  inApp: InAppBrowser | null;
  // A wallet app's own dapp browser, where an injected provider is expected. It can also be inApp.
  walletBrowser: string | null;
};

const MAX_UA_CHARS = 1024;

// Order matters: Messenger and Threads embed Facebook and Instagram tokens, so they are checked first.
const IN_APP: readonly [InAppBrowser, RegExp][] = [
  ["messenger", /FBAN\/Messenger|MessengerForiOS|FB_IAB\/MESSENGER|Orca-Android/i],
  ["facebook", /FBAN|FBAV|FB_IAB|FBIOS|FB4A/],
  ["instagram", /Instagram/i],
  ["threads", /\bBarcelona\b/],
  ["tiktok", /musical_ly|trill_|TikTok|BytedanceWebview/i],
  ["snapchat", /Snapchat/i],
  ["linkedin", /LinkedInApp/i],
  ["x", /Twitter for (iPhone|Android)/i],
  ["line", /\bLine\/\d/],
  ["wechat", /MicroMessenger/i],
  ["kakao", /KAKAOTALK/i],
  ["pinterest", /Pinterest/i],
];

// Only tokens with a documented user agent are listed; see the plan summary for the ones left out.
const WALLET_BROWSERS: readonly [string, RegExp][] = [["metamask", /MetaMaskMobile/i]];

// Name tokens first, most specific first. "Chrome/" precedes "Safari/" because Chrome carries both.
const BROWSERS: readonly [BrowserClass, RegExp][] = [
  ["edge", /EdgA|EdgiOS|Edg\//],
  ["opera", /OPR|OPiOS/],
  ["samsung", /SamsungBrowser/],
  ["firefox", /FxiOS|Firefox\//],
  ["chrome", /CriOS|Chrome\//],
  ["safari", /Version\/[\d.]+.*Safari\//],
];

// iPadOS 13+ sends a Macintosh user agent, so an iPad in desktop mode is reported as "other", not iOS.
function detectOs(ua: string): OsClass {
  if (/iPhone|iPad|iPod/.test(ua)) return "ios";
  return /Android/.test(ua) ? "android" : "other";
}

// Pure and fail-open: anything it cannot place is "other"/null, never an error, so an odd user agent
// never blocks a sign-in method.
export function detectEnvironment(userAgent: string | null | undefined): Environment {
  const ua = (userAgent ?? "").slice(0, MAX_UA_CHARS);
  const os = detectOs(ua);

  let inApp: InAppBrowser | null = IN_APP.find(([, re]) => re.test(ua))?.[0] ?? null;
  // Shape fallbacks: Android WebView carries "; wv)"; iOS WKWebView omits "Safari/".
  if (!inApp && /; wv\)/.test(ua)) inApp = "android_webview";
  if (!inApp && os === "ios" && /AppleWebKit/.test(ua) && !/Safari\//.test(ua)) inApp = "ios_webview";

  return {
    os,
    browser: BROWSERS.find(([, re]) => re.test(ua))?.[0] ?? "other",
    mobile: /Mobi|Android|iPhone|iPod/.test(ua),
    inApp,
    walletBrowser: WALLET_BROWSERS.find(([, re]) => re.test(ua))?.[0] ?? null,
  };
}

// Short stable label for logs, e.g. "ios-safari" or "android-facebook". No version, so logs stay low-cardinality.
export function uaClass(env: Environment): string {
  return `${env.os}-${env.inApp ?? env.browser}`;
}

export type Capabilities = {
  secureContext: boolean;
  fetch: boolean;
  url: boolean;
  textEncoder: boolean;
  cryptoSubtle: boolean;
  localStorage: boolean;
  sessionStorage: boolean;
  cookies: boolean;
  bigint: boolean;
};

type StorageProbe = { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void };

// Structural so it is testable without jsdom; the real `window` satisfies it.
export type CapabilityWindow = {
  isSecureContext?: boolean;
  fetch?: unknown;
  URL?: unknown;
  TextEncoder?: unknown;
  BigInt?: unknown;
  crypto?: { subtle?: unknown };
  navigator?: { cookieEnabled?: boolean };
  localStorage?: StorageProbe;
  sessionStorage?: StorageProbe;
};

// Safari private mode and blocked-cookie settings throw on access or on the first write.
function storageWorks(read: () => StorageProbe | undefined) {
  try {
    const store = read();
    if (!store) return false;
    store.setItem("auth.probe", "1");
    const readBack = store.getItem("auth.probe") === "1";
    store.removeItem("auth.probe");
    return readBack;
  } catch {
    return false;
  }
}

export function probeCapabilities(win: CapabilityWindow): Capabilities {
  const has = (read: () => unknown) => {
    try {
      return Boolean(read());
    } catch {
      return false;
    }
  };
  return {
    secureContext: win.isSecureContext === true,
    fetch: has(() => typeof win.fetch === "function"),
    url: has(() => typeof win.URL === "function"),
    textEncoder: has(() => typeof win.TextEncoder === "function"),
    cryptoSubtle: has(() => win.crypto?.subtle),
    localStorage: storageWorks(() => win.localStorage),
    sessionStorage: storageWorks(() => win.sessionStorage),
    cookies: has(() => win.navigator?.cookieEnabled),
    bigint: has(() => typeof win.BigInt === "function"),
  };
}
