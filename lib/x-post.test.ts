import { afterEach, describe, expect, it, vi } from "vitest";
import { must } from "./must";
import { compactCount, fetchXPost, toXPost, xAvatar, xImage, xIntent, xPostId, xSrcSet, xToken } from "./x-post";

const AUTHOR = {
  id_str: "1353836358901501952",
  name: "Anthropic",
  screen_name: "AnthropicAI",
  is_blue_verified: true,
  verified: false,
  profile_image_url_https: "https://pbs.twimg.com/profile_images/1798110641414443008/XP8gyBaY_normal.jpg",
};

const CARD_POST = {
  __typename: "Tweet",
  favorite_count: 2762,
  conversation_count: 412,
  created_at: "2026-06-26T15:25:47.000Z",
  display_text_range: [0, 274],
  id_str: "2070528961235575278",
  text: "To keep pace with AI progress, we're advancing how we study Claude's economic impact. \n\nHourly sampling and survey data show us how the cadences of life shape usage. https://t.co/Waov1B6iG1",
  entities: {
    urls: [
      {
        display_url: "anthropic.com/research/econo…",
        expanded_url: "https://www.anthropic.com/research/economic-index-june-2026-report",
        indices: [167, 190],
        url: "https://t.co/Waov1B6iG1",
      },
    ],
  },
  user: AUTHOR,
  card: {
    name: "summary_large_image",
    url: "https://t.co/Waov1B6iG1",
    binding_values: {
      title: { string_value: "Anthropic Economic Index report: Cadences", type: "STRING" },
      description: { string_value: "When people come to Claude and what they produce with it.", type: "STRING" },
      domain: { string_value: "www.anthropic.com", type: "STRING" },
      vanity_url: { string_value: "anthropic.com", type: "STRING" },
      thumbnail_image_large: {
        image_value: { url: "https://pbs.twimg.com/card_img/2106915622936600576/GXB-9pjV?format=jpg&name=600x600", width: 600, height: 316 },
      },
      thumbnail_image_original: {
        image_value: {
          alt: "Large magnifying glass with code symbols",
          url: "https://pbs.twimg.com/card_img/2106915622936600576/GXB-9pjV?format=jpg&name=orig",
          width: 1900,
          height: 1000,
        },
      },
    },
  },
};

const QUOTE_POST = {
  __typename: "Tweet",
  favorite_count: 17296,
  conversation_count: 627,
  created_at: "2026-09-22T16:31:47.000Z",
  display_text_range: [0, 35],
  entities: {},
  id_str: "2102435703535939725",
  text: "Claude Opus 5.5 is available today.",
  user: AUTHOR,
  quoted_tweet: {
    favorite_count: 97141,
    reply_count: 3345,
    created_at: "2026-09-22T16:31:01.000Z",
    display_text_range: [0, 175],
    entities: { media: [{ display_url: "pic.x.com/Q9C2VKQ79f", indices: [176, 199], url: "https://t.co/Q9C2VKQ79f" }] },
    id_str: "2102435511222890900",
    text: "Introducing Claude Opus 5.5, the first model in our new Claude 5.5 family.\n\nIt costs 40% less to run than Opus 5. https://t.co/Q9C2VKQ79f",
    user: { ...AUTHOR, name: "Claude", screen_name: "claudeai" },
    mediaDetails: [
      {
        type: "video",
        url: "https://t.co/Q9C2VKQ79f",
        media_url_https: "https://pbs.twimg.com/media/HS1aPgYWMAAP9sw.jpg",
        original_info: { width: 1280, height: 720 },
        video_info: { duration_millis: 20000 },
      },
    ],
  },
};

const PHOTO_POST = {
  __typename: "Tweet",
  favorite_count: 1861270,
  conversation_count: 158754,
  possibly_sensitive: false,
  created_at: "2014-03-03T03:06:13.000Z",
  display_text_range: [0, 58],
  entities: {
    hashtags: [{ indices: [51, 58], text: "oscars" }],
    media: [{ display_url: "pic.x.com/C9U5NOtGap", indices: [59, 81], url: "http://t.co/C9U5NOtGap" }],
  },
  id_str: "440322224407314432",
  text: "If only Bradley's arm was longer. Best photo ever. #oscars http://t.co/C9U5NOtGap",
  user: { name: "The Ellen Show", screen_name: "TheEllenShow", profile_image_url_https: "https://pbs.twimg.com/profile_images/1/abc_normal.jpg" },
  mediaDetails: [
    {
      type: "photo",
      url: "http://t.co/C9U5NOtGap",
      media_url_https: "https://pbs.twimg.com/media/BhxWutnCEAAtEQ6.jpg",
      ext_alt_text: "A group selfie at the Oscars",
      original_info: { width: 1920, height: 1080 },
    },
  ],
};

const MIXED_POST = {
  __typename: "Tweet",
  favorite_count: 12,
  conversation_count: 3,
  created_at: "2026-10-01T00:00:00.000Z",
  display_text_range: [15, 92],
  id_str: "1900000000000000001",
  text: "@spectrumwebco R&amp;D update with @Solana: $SOL agents &lt;3 #Web3 https://t.co/abc123",
  entities: {
    user_mentions: [
      { indices: [0, 14], screen_name: "spectrumwebco" },
      { indices: [35, 42], screen_name: "solana" },
    ],
    symbols: [{ indices: [44, 48], text: "SOL" }],
    hashtags: [{ indices: [63, 68], text: "Web3" }],
    urls: [{ indices: [69, 92], url: "https://t.co/abc123", display_url: "spectrumweb.co/news/agents", expanded_url: "https://www.spectrumweb.co/news/agents" }],
  },
  user: { name: "Spectrum Web Co", screen_name: "spectrumwebco", profile_image_url_https: "https://pbs.twimg.com/profile_images/2/xyz_normal.png" },
};

describe("xPostId", () => {
  it("reads ids from x.com, twitter.com and bare ids", () => {
    expect(xPostId("https://x.com/AnthropicAI/status/2070528961235575278")).toBe("2070528961235575278");
    expect(xPostId("https://twitter.com/jack/status/20?s=20")).toBe("20");
    expect(xPostId("https://mobile.twitter.com/TheEllenShow/status/440322224407314432/photo/1")).toBe("440322224407314432");
    expect(xPostId("https://x.com/i/web/status/1900000000000000001")).toBe("1900000000000000001");
    expect(xPostId(" 1900000000000000001 ")).toBe("1900000000000000001");
  });

  it("rejects other hosts and malformed input", () => {
    expect(xPostId("https://example.com/user/status/1900000000000000001")).toBe(null);
    expect(xPostId("not a url")).toBe(null);
    expect(xPostId("https://x.com/spectrumwebco")).toBe(null);
  });
});

describe("toXPost", () => {
  it("parses a link post with its card", () => {
    const post = toXPost(CARD_POST);
    expect(post?.url).toBe("https://x.com/AnthropicAI/status/2070528961235575278");
    expect(post?.author).toMatchObject({ name: "Anthropic", handle: "AnthropicAI", verified: true });
    expect(post?.author.avatar).toBe("https://pbs.twimg.com/profile_images/1798110641414443008/XP8gyBaY_200x200.jpg");
    expect(post?.segments.at(-1)).toEqual({
      kind: "link",
      text: "anthropic.com/research/econo…",
      href: "https://www.anthropic.com/research/economic-index-june-2026-report",
    });
    expect(post?.text.endsWith("anthropic.com/research/econo…")).toBe(true);
    expect(post?.card).toMatchObject({
      url: "https://www.anthropic.com/research/economic-index-june-2026-report",
      title: "Anthropic Economic Index report: Cadences",
      domain: "anthropic.com",
      image: { width: 1900, height: 1000, alt: "Large magnifying glass with code symbols" },
    });
    expect(post?.links).toEqual(["https://www.anthropic.com/research/economic-index-june-2026-report"]);
    expect(post?.likes).toBe(2762);
    expect(post?.replies).toBe(412);
  });

  it("parses a quoted post one level deep and drops its media link", () => {
    const post = toXPost(QUOTE_POST);
    expect(post?.text).toBe("Claude Opus 5.5 is available today.");
    expect(post?.quoted?.author.handle).toBe("claudeai");
    expect(post?.quoted?.text.endsWith("than Opus 5.")).toBe(true);
    expect(post?.quoted?.video).toEqual({ poster: "https://pbs.twimg.com/media/HS1aPgYWMAAP9sw.jpg", width: 1280, height: 720, duration: 20000 });
    expect(post?.quoted?.replies).toBe(3345);
    expect(post?.quoted?.quoted).toBe(null);
  });

  it("collects photos with alt text and hashtags", () => {
    const post = toXPost(PHOTO_POST);
    expect(post?.photos).toEqual([{ url: "https://pbs.twimg.com/media/BhxWutnCEAAtEQ6.jpg", width: 1920, height: 1080, alt: "A group selfie at the Oscars" }]);
    expect(post?.text).toBe("If only Bradley's arm was longer. Best photo ever. #oscars");
    expect(post?.hashtags).toEqual(["oscars"]);
    expect(post?.author.verified).toBe(false);
  });

  it("decodes entities, links mentions, cashtags and hashtags, and skips the reply prefix", () => {
    const post = toXPost(MIXED_POST);
    expect(post?.segments).toEqual([
      { kind: "text", text: "R&D update with " },
      { kind: "mention", text: "@solana", href: "https://x.com/solana" },
      { kind: "text", text: ": " },
      { kind: "cashtag", text: "$SOL", href: "https://x.com/search?q=%24SOL" },
      { kind: "text", text: " agents <3 " },
      { kind: "hashtag", text: "#Web3", href: "https://x.com/hashtag/Web3" },
      { kind: "text", text: " " },
      { kind: "link", text: "spectrumweb.co/news/agents", href: "https://www.spectrumweb.co/news/agents" },
    ]);
    expect(post?.text).toBe("R&D update with @solana: $SOL agents <3 #Web3 spectrumweb.co/news/agents");
  });

  it("returns null for tombstones and empty payloads", () => {
    expect(toXPost({ __typename: "TweetTombstone", tombstone: { text: { text: "This Post is unavailable." } } })).toBe(null);
    expect(toXPost(null)).toBe(null);
    expect(toXPost({})).toBe(null);
  });
});

describe("image helpers", () => {
  it("rewrites X CDN media to sized webp", () => {
    expect(xImage("https://pbs.twimg.com/media/BhxWutnCEAAtEQ6.jpg", "small")).toBe("https://pbs.twimg.com/media/BhxWutnCEAAtEQ6?format=webp&name=small");
    expect(xImage("https://pbs.twimg.com/media/BhxWutnCEAAtEQ6.jpg", "medium", "jpg")).toBe("https://pbs.twimg.com/media/BhxWutnCEAAtEQ6?format=jpg&name=medium");
    expect(xImage("https://pbs.twimg.com/card_img/2106915622936600576/GXB-9pjV?format=jpg&name=orig", "large")).toBe(
      "https://pbs.twimg.com/card_img/2106915622936600576/GXB-9pjV?format=webp&name=large",
    );
  });

  it("leaves other hosts and avatars alone", () => {
    expect(xImage("https://www.spectrumweb.co/news/photo.jpg", "large")).toBe("https://www.spectrumweb.co/news/photo.jpg");
    expect(xImage("https://pbs.twimg.com/profile_images/1/abc_normal.jpg")).toBe("https://pbs.twimg.com/profile_images/1/abc_normal.jpg");
    expect(xSrcSet("https://www.spectrumweb.co/news/photo.jpg")).toBeUndefined();
    expect(xSrcSet("https://pbs.twimg.com/media/A.jpg")?.split(", ")).toHaveLength(3);
  });

  it("upsizes avatars", () => {
    expect(xAvatar("https://pbs.twimg.com/profile_images/1/abc_normal.jpg")).toBe("https://pbs.twimg.com/profile_images/1/abc_200x200.jpg");
  });
});

describe("helpers", () => {
  it("builds intent links and compact counts", () => {
    expect(xIntent("123", "like")).toBe("https://x.com/intent/like?tweet_id=123");
    expect(xIntent("123", "repost")).toBe("https://x.com/intent/retweet?tweet_id=123");
    expect(xIntent("123", "reply")).toBe("https://x.com/intent/post?in_reply_to=123");
    expect(compactCount(1861270)).toBe("1.9M");
    expect(compactCount(412)).toBe("412");
  });

  it("derives the syndication token", () => {
    expect(xToken("20")).toMatch(/^[0-9a-z]+$/);
  });
});

describe("fetchXPost", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("fetches and parses a post", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(PHOTO_POST), { status: 200 }));
    vi.stubGlobal("fetch", fetcher);
    const post = await fetchXPost("https://x.com/TheEllenShow/status/440322224407314432");
    expect(post?.id).toBe("440322224407314432");
    expect(String(must(fetcher.mock.calls[0], "fetch call")[0])).toContain("id=440322224407314432");
  });

  it("returns null on errors without throwing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Not found", { status: 404 })));
    expect(await fetchXPost("1900000000000000001")).toBe(null);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await fetchXPost("1900000000000000001")).toBe(null);
    expect(await fetchXPost("https://example.com/nope")).toBe(null);
  });
});
