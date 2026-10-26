import { describe, expect, it } from "vitest";
import { assertWellFormedXml, xmlValues } from "@/lib/xml-check";

const wrap = (body: string) => `<?xml version="1.0" encoding="UTF-8"?>${body}`;

describe("assertWellFormedXml", () => {
  it("accepts escaped text, quoted attributes, self-closing tags and CDATA holding markup", () => {
    expect(() => assertWellFormedXml(wrap('<a x="1&amp;2"><b/><c>A &amp; B &lt;i&gt;</c><d><![CDATA[<p>1 < 2 & 3</p>]]></d></a>'))).not.toThrow();
  });

  it.each([
    ["a bare ampersand", "<a>fish & chips</a>"],
    ["an unescaped less-than in text", "<a>1 < 2</a>"],
    ["a mismatched closing tag", "<a><b></a></b>"],
    ["an unclosed element", "<a><b></b>"],
    ["an unquoted attribute", "<a x=1></a>"],
    ["two root elements", "<a></a><b></b>"],
    ["an unterminated CDATA section", "<a><![CDATA[x</a>"],
  ])("rejects %s", (_name, body) => {
    expect(() => assertWellFormedXml(wrap(body))).toThrow();
  });

  it("rejects a document without the XML declaration", () => {
    expect(() => assertWellFormedXml("<a></a>")).toThrow("declaration");
  });
});

describe("xmlValues", () => {
  it("decodes entities in every leaf element of that name", () => {
    expect(xmlValues("<r><t>A &amp; B</t><t>&quot;q&quot;</t><u>x</u></r>", "t")).toEqual(["A & B", '"q"']);
  });
});
