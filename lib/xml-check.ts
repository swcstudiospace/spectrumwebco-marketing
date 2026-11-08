// A minimal well-formedness checker for the XML the site generates by string templating (RSS, sitemaps).
// It is used by tests only: it verifies the one thing templating can get wrong, namely balanced tags,
// quoted attributes and escaped text, without pulling in an XML parser dependency.

import { must } from "@/lib/must";

const TAG = /<(\/?)([A-Za-z][\w.:-]*)((?:\s+[\w.:-]+="[^"<]*")*)\s*(\/?)>/g;
const BARE_AMPERSAND = /&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/;
const PROLOG = '<?xml version="1.0" encoding="UTF-8"?>';

export function assertWellFormedXml(xml: string): void {
  if (!xml.startsWith(PROLOG)) throw new Error("missing XML declaration");
  const body = xml.slice(PROLOG.length).replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, "");
  if (body.includes("<![CDATA[") || body.includes("]]>")) throw new Error("unbalanced CDATA section");
  const stack: string[] = [];
  let roots = 0;
  let cursor = 0;
  const text = (chunk: string) => {
    if (chunk.includes("<")) throw new Error(`unescaped "<" in text: ${chunk.slice(0, 60)}`);
    if (BARE_AMPERSAND.test(chunk)) throw new Error(`unescaped "&" in: ${chunk.slice(0, 60)}`);
  };
  for (const match of body.matchAll(TAG)) {
    const [raw, closing, name, attributes, selfClosing] = match;
    const tag = must(name, "tag name");
    text(body.slice(cursor, match.index));
    text(must(attributes, "tag attributes"));
    cursor = match.index + raw.length;
    if (closing) {
      if (stack.pop() !== tag) throw new Error(`mismatched closing tag </${tag}>`);
      continue;
    }
    if (stack.length === 0) roots += 1;
    if (!selfClosing) stack.push(tag);
  }
  text(body.slice(cursor));
  if (stack.length) throw new Error(`unclosed element <${stack.at(-1)}>`);
  if (roots !== 1) throw new Error(`expected one root element, found ${roots}`);
}

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&apos;": "'" };

// The decoded text of every <tag>text</tag> element that has no child elements.
export function xmlValues(xml: string, tag: string): string[] {
  const pattern = new RegExp(`<${tag}>([^<]*)</${tag}>`, "g");
  return [...xml.matchAll(pattern)].map(([, value]) =>
    must(value, "xml text").replace(/&(?:amp|lt|gt|quot|apos);/g, (entity) => must(ENTITIES[entity], "xml entity")),
  );
}
