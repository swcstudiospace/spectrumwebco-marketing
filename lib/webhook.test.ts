import { Buffer } from "node:buffer";
import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyWebhook, WEBHOOK_TOLERANCE_SECONDS } from "./webhook";

const KEY = Buffer.from("spectrum-web-co-send-email-hook-test-key");
const SECRET = `v1,whsec_${KEY.toString("base64")}`;
const OTHER_KEY = Buffer.from("a-completely-different-hook-secret");
const OTHER_SECRET = `v1,whsec_${OTHER_KEY.toString("base64")}`;
const NOW = 1_760_000_000_000;
const TS = String(NOW / 1000);
const ID = "msg_2KWPBgLlAfxdpx2AI54pPJ85f4W";
const BODY = JSON.stringify({
  user: { email: "priya@harbourlogistics.com.au" },
  email_data: { email_action_type: "magiclink", token: "482915", token_hash: "pkce_7d5b7b1964cf5d38" },
});

const sign = (key: Buffer, id = ID, ts = TS, body = BODY) =>
  `v1,${createHmac("sha256", key).update(`${id}.${ts}.${body}`).digest("base64")}`;

function headers(over: Record<string, string | null> = {}) {
  const h = new Headers({ "webhook-id": ID, "webhook-timestamp": TS, "webhook-signature": sign(KEY) });
  for (const [name, value] of Object.entries(over)) {
    if (value === null) h.delete(name);
    else h.set(name, value);
  }
  return h;
}

describe("verifyWebhook", () => {
  it("matches the Standard Webhooks reference vector", () => {
    const h = new Headers({
      "webhook-id": "msg_p5jXN8AQM9LWM0D4loKWxJek",
      "webhook-timestamp": "1614265330",
      "webhook-signature": "v1,g0hM9SsE+OTPJTGt/tmIKtSyZlE3uFJELVlNIOLJ1OE=",
    });
    expect(
      verifyWebhook('{"test": 2432232314}', h, "v1,whsec_MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw", 1614265330 * 1000),
    ).toBe("ok");
  });

  it("accepts a valid signature", () => {
    expect(verifyWebhook(BODY, headers(), SECRET, NOW)).toBe("ok");
  });

  it("rejects a tampered body", () => {
    const tampered = BODY.replace("priya@harbourlogistics.com.au", "attacker@example.com");
    expect(verifyWebhook(tampered, headers(), SECRET, NOW)).toBe("bad_signature");
    expect(verifyWebhook(`${BODY} `, headers(), SECRET, NOW)).toBe("bad_signature");
  });

  it("rejects a tampered id or timestamp", () => {
    expect(verifyWebhook(BODY, headers({ "webhook-id": "msg_other" }), SECRET, NOW)).toBe("bad_signature");
    expect(verifyWebhook(BODY, headers({ "webhook-timestamp": String(Number(TS) + 1) }), SECRET, NOW)).toBe(
      "bad_signature",
    );
  });

  it("rejects a signature made with the wrong secret", () => {
    expect(verifyWebhook(BODY, headers({ "webhook-signature": sign(OTHER_KEY) }), SECRET, NOW)).toBe("bad_signature");
    expect(verifyWebhook(BODY, headers(), OTHER_SECRET, NOW)).toBe("bad_signature");
  });

  it("rejects stale and future timestamps outside five minutes", () => {
    const edge = WEBHOOK_TOLERANCE_SECONDS * 1000;
    expect(WEBHOOK_TOLERANCE_SECONDS).toBe(300);
    expect(verifyWebhook(BODY, headers(), SECRET, NOW + edge)).toBe("ok");
    expect(verifyWebhook(BODY, headers(), SECRET, NOW - edge)).toBe("ok");
    expect(verifyWebhook(BODY, headers(), SECRET, NOW + edge + 1000)).toBe("stale");
    expect(verifyWebhook(BODY, headers(), SECRET, NOW - edge - 1000)).toBe("stale");
  });

  it("accepts a header with several space-separated signatures when one matches", () => {
    const list = [
      sign(OTHER_KEY),
      "v1a,hnO3f9T8Ytu9HwrXslvumlUpqtNVqkhqw/enGzPCXe5BdqzCInXqYXFymVJaA7AZdpXwVLPo3mNl8EM+m7TBAg==",
      sign(KEY),
    ];
    expect(verifyWebhook(BODY, headers({ "webhook-signature": list.join(" ") }), SECRET, NOW)).toBe("ok");
    expect(
      verifyWebhook(BODY, headers({ "webhook-signature": [sign(OTHER_KEY), "v1,bm9wZQ=="].join(" ") }), SECRET, NOW),
    ).toBe("bad_signature");
  });

  it("ignores signatures with an unknown version prefix", () => {
    const bare = sign(KEY).slice(3);
    expect(verifyWebhook(BODY, headers({ "webhook-signature": `v1a,${bare}` }), SECRET, NOW)).toBe("bad_signature");
    expect(verifyWebhook(BODY, headers({ "webhook-signature": bare }), SECRET, NOW)).toBe("bad_signature");
  });

  it("accepts any secret in a rotated | list", () => {
    expect(verifyWebhook(BODY, headers(), `${OTHER_SECRET}|${SECRET}`, NOW)).toBe("ok");
  });

  it("rejects requests without headers, timestamp or secret", () => {
    expect(verifyWebhook(BODY, headers({ "webhook-signature": null }), SECRET, NOW)).toBe("missing_headers");
    expect(verifyWebhook(BODY, headers({ "webhook-id": null }), SECRET, NOW)).toBe("missing_headers");
    expect(verifyWebhook(BODY, headers({ "webhook-timestamp": "soon" }), SECRET, NOW)).toBe("bad_timestamp");
    expect(verifyWebhook(BODY, headers(), undefined, NOW)).toBe("no_secret");
    expect(verifyWebhook(BODY, headers(), "v1,whsec_", NOW)).toBe("no_secret");
  });
});
