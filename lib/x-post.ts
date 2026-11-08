import { cache } from "react";
import { must } from "@/lib/must";

export type XMedia = { url: string; width: number; height: number; alt: string };

export type XSegment = { kind: "text" | "link" | "hashtag" | "mention" | "cashtag"; text: string; href?: string };

export type XAuthor = { name: string; handle: string; avatar: string; verified: boolean; url: string };

export type XVideo = { poster: string; width: number; height: number; duration: number };

export type XCard = { url: string; title: string; description: string; domain: string; image: XMedia | null };

export type XPost = {
  id: string;
  url: string;
  text: string;
  segments: XSegment[];
  createdAt: string;
  author: XAuthor;
  likes: number;
  replies: number;
  photos: XMedia[];
  video: XVideo | null;
  card: XCard | null;
  quoted: XPost | null;
  links: string[];
  hashtags: string[];
  sensitive: boolean;
};

export type XImageSize = "small" | "medium" | "large" | "orig";

type Raw = Record<string, unknown>;

type Entity = { kind: XSegment["kind"] | "media"; at: number; token: string; text: string; href?: string };

const SYNDICATION = "https://cdn.syndication.twimg.com/tweet-result";
const REVALIDATE = 900;
const X_HOST = /^(?:www\.|mobile\.)?(?:x|twitter)\.com$/i;

const obj = (value: unknown): Raw => (value && typeof value === "object" ? (value as Raw) : {});
const list = (value: unknown): Raw[] => (Array.isArray(value) ? value.map(obj) : []);
const str = (value: unknown) => (typeof value === "string" ? value : typeof value === "number" ? String(value) : "");
const num = (value: unknown) => {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
};

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&apos;": "'" };

export const decodeEntities = (text: string) => text.replace(/&(?:amp|lt|gt|quot|apos|#39);/g, (m) => ENTITIES[m] ?? m);

export function xPostId(input: string): string | null {
  const value = input.trim();
  if (/^\d{1,25}$/.test(value)) return value;
  try {
    const url = new URL(value);
    if (!X_HOST.test(url.hostname)) return null;
    const match = url.pathname.match(/\/status(?:es)?\/(\d{1,25})/);
    return match ? must(match[1], "tweet id") : null;
  } catch {
    return null;
  }
}

export function xToken(id: string) {
  return ((Number(id) / 1e15) * Math.PI).toString(36).replace(/(0+|\.)/g, "");
}

export function xImage(url: string, size: XImageSize = "medium", format: "webp" | "jpg" | "png" = "webp") {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "pbs.twimg.com" || parsed.pathname.startsWith("/profile_images/")) return url;
    const ext = parsed.pathname.match(/\.(jpe?g|png|webp|gif)$/i);
    parsed.pathname = parsed.pathname.replace(/\.(jpe?g|png|webp|gif)$/i, "");
    parsed.search = "";
    parsed.searchParams.set("format", format === "webp" ? "webp" : (ext ? must(ext[1], "image extension").toLowerCase().replace("jpeg", "jpg") : format));
    parsed.searchParams.set("name", size);
    return parsed.toString();
  } catch {
    return url;
  }
}

export function xSrcSet(url: string) {
  if (!url.includes("pbs.twimg.com")) return undefined;
  return [`${xImage(url, "small")} 680w`, `${xImage(url, "medium")} 1200w`, `${xImage(url, "large")} 2048w`].join(", ");
}

export function xAvatar(url: string) {
  return url.replace(/_(?:normal|bigger|mini)(\.[a-z]+)$/i, "_200x200$1");
}

export function xIntent(id: string, action: "like" | "repost" | "reply") {
  if (action === "like") return `https://x.com/intent/like?tweet_id=${id}`;
  if (action === "repost") return `https://x.com/intent/retweet?tweet_id=${id}`;
  return `https://x.com/intent/post?in_reply_to=${id}`;
}

const compactFormat = new Intl.NumberFormat("en-AU", { notation: "compact", maximumFractionDigits: 1 });

export const compactCount = (n: number) => compactFormat.format(n);

function entitiesOf(raw: Raw, source: Raw): Entity[] {
  const at = (e: Raw) => (Array.isArray(e.indices) ? num(e.indices[0]) : 0);
  const out: Entity[] = [];
  for (const e of list(source.urls)) {
    const href = str(e.expanded_url) || str(e.url);
    out.push({ kind: "link", at: at(e), token: str(e.url), text: str(e.display_url) || href, href });
  }
  for (const e of list(source.hashtags)) {
    const tag = str(e.text);
    out.push({ kind: "hashtag", at: at(e), token: `#${tag}`, text: `#${tag}`, href: `https://x.com/hashtag/${encodeURIComponent(tag)}` });
  }
  for (const e of list(source.user_mentions)) {
    const handle = str(e.screen_name);
    out.push({ kind: "mention", at: at(e), token: `@${handle}`, text: `@${handle}`, href: `https://x.com/${handle}` });
  }
  for (const e of list(source.symbols)) {
    const symbol = str(e.text);
    out.push({ kind: "cashtag", at: at(e), token: `$${symbol}`, text: `$${symbol}`, href: `https://x.com/search?q=%24${encodeURIComponent(symbol)}` });
  }
  for (const e of list(source.media ?? obj(raw.entities).media)) out.push({ kind: "media", at: at(e), token: str(e.url), text: "" });
  return out.filter((e) => e.token).sort((a, b) => a.at - b.at);
}

function segmentsOf(text: string, entities: Entity[], start: number): XSegment[] {
  const segments: XSegment[] = [];
  const lower = text.toLowerCase();
  let cursor = Array.from(text).slice(0, start).join("").length;
  const pushText = (value: string) => {
    if (!value) return;
    const decoded = decodeEntities(value);
    const last = segments[segments.length - 1];
    if (last?.kind === "text") last.text += decoded;
    else segments.push({ kind: "text", text: decoded });
  };
  for (const entity of entities) {
    const index = lower.indexOf(entity.token.toLowerCase(), cursor);
    if (index < 0) continue;
    pushText(text.slice(cursor, index));
    if (entity.kind !== "media") segments.push({ kind: entity.kind, text: decodeEntities(entity.text), href: entity.href });
    cursor = index + entity.token.length;
  }
  pushText(text.slice(cursor));
  const first = segments[0];
  if (first?.kind === "text") first.text = first.text.replace(/^\s+/, "");
  const last = segments[segments.length - 1];
  if (last?.kind === "text") last.text = last.text.replace(/\s+$/, "");
  return segments.filter((s) => s.kind !== "text" || s.text);
}

function mediaOf(raw: Raw) {
  const details = list(raw.mediaDetails);
  const photos: XMedia[] = details
    .filter((m) => str(m.type) === "photo" && str(m.media_url_https))
    .map((m) => {
      const size = obj(m.original_info);
      return { url: str(m.media_url_https), width: num(size.width) || 1200, height: num(size.height) || 675, alt: str(m.ext_alt_text) };
    });
  if (!photos.length) {
    for (const p of list(raw.photos)) {
      if (str(p.url)) photos.push({ url: str(p.url), width: num(p.width) || 1200, height: num(p.height) || 675, alt: str(p.accessibilityLabel) });
    }
  }
  const clip = details.find((m) => ["video", "animated_gif"].includes(str(m.type)) && str(m.media_url_https));
  const video: XVideo | null = clip
    ? {
        poster: str(clip.media_url_https),
        width: num(obj(clip.original_info).width) || 1280,
        height: num(obj(clip.original_info).height) || 720,
        duration: num(obj(clip.video_info).duration_millis),
      }
    : null;
  return { photos, video };
}

function cardOf(raw: Raw, urls: Raw[]): XCard | null {
  const card = obj(raw.card);
  const values = obj(card.binding_values);
  const value = (key: string) => str(obj(values[key]).string_value);
  const title = value("title");
  if (!title) return null;
  const short = str(card.url) || value("card_url");
  const expanded = urls.find((u) => str(u.url) === short);
  const url = str(expanded?.expanded_url) || short;
  const pick = [
    "thumbnail_image_original",
    "photo_image_full_size_original",
    "summary_photo_image_original",
    "player_image_original",
    "photo_image_full_size_large",
    "summary_photo_image_large",
    "thumbnail_image_large",
    "player_image_large",
    "thumbnail_image",
  ]
    .map((key) => obj(obj(values[key]).image_value))
    .find((img) => str(img.url));
  let domain = value("vanity_url") || value("domain");
  if (!domain && url) {
    try {
      domain = new URL(url).hostname.replace(/^www\./, "");
    } catch {
      domain = "";
    }
  }
  return {
    url,
    title: decodeEntities(title),
    description: decodeEntities(value("description")),
    domain,
    image: pick ? { url: str(pick.url), width: num(pick.width) || 1200, height: num(pick.height) || 628, alt: decodeEntities(str(pick.alt) || title) } : null,
  };
}

export function toXPost(input: unknown, depth = 0): XPost | null {
  const raw = obj(input);
  const id = str(raw.id_str);
  if (!id || str(raw.__typename) === "TweetTombstone") return null;
  const user = obj(raw.user);
  const handle = str(user.screen_name);
  const note = obj(obj(obj(raw.note_tweet).note_tweet_results).result);
  const long = str(note.text);
  const entitySource = long ? obj(note.entity_set) : obj(raw.entities);
  const text = long || str(raw.text);
  const range = Array.isArray(raw.display_text_range) && !long ? num(raw.display_text_range[0]) : 0;
  const entities = entitiesOf(raw, entitySource);
  const segments = segmentsOf(text, entities, range);
  const { photos, video } = mediaOf(raw);
  const urls = [...list(obj(raw.entities).urls), ...list(entitySource.urls)];
  return {
    id,
    url: `https://x.com/${handle || "i"}/status/${id}`,
    text: segments.map((s) => s.text).join("").trim(),
    segments,
    createdAt: str(raw.created_at),
    author: {
      name: decodeEntities(str(user.name)) || handle,
      handle,
      avatar: xAvatar(str(user.profile_image_url_https)),
      verified: Boolean(user.is_blue_verified || user.verified || str(user.verified_type)),
      url: `https://x.com/${handle}`,
    },
    likes: num(raw.favorite_count),
    replies: num(raw.conversation_count) || num(raw.reply_count),
    photos,
    video,
    card: cardOf(raw, urls),
    quoted: depth === 0 && raw.quoted_tweet ? toXPost(raw.quoted_tweet, depth + 1) : null,
    links: entities.filter((e) => e.kind === "link" && e.href).map((e) => e.href as string),
    hashtags: entities.filter((e) => e.kind === "hashtag").map((e) => e.token.slice(1)),
    sensitive: Boolean(raw.possibly_sensitive),
  };
}

export async function fetchXPost(input: string): Promise<XPost | null> {
  const id = xPostId(input);
  if (!id) return null;
  const url = `${SYNDICATION}?id=${id}&lang=en&token=${xToken(id)}`;
  try {
    const res = await fetch(url, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: REVALIDATE, tags: [`x-post-${id}`] },
    });
    if (!res.ok) return null;
    return toXPost(await res.json());
  } catch {
    return null;
  }
}

export const getXPost = cache(fetchXPost);
