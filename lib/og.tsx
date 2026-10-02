import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = "image/png";

const INK = "#1a0f33";
const SOFT = "#4a3d6b";
const VIOLET = "#7137ea";
const NEON = "139 92 246";

const fontDir = join(process.cwd(), "assets", "fonts");
const fonts = Promise.all([
  readFile(join(fontDir, "anybody-800-condensed.woff")),
  readFile(join(fontDir, "dm-sans-500.woff")),
  readFile(join(fontDir, "space-mono-400.woff")),
  readFile(join(fontDir, "space-mono-700.woff")),
]);

type OgCard = { eyebrow: string; title: string; line?: string };

const titleSize = (title: string) => (title.length <= 22 ? 104 : title.length <= 38 ? 84 : title.length <= 56 ? 68 : 58);

function Cube({ size }: { size: number }) {
  return (
    <svg width={size} height={(size * 34) / 32} viewBox="0 0 32 34">
      <polygon points="16,1 31,8.5 16,16 1,8.5" fill="#c3aefc" />
      <polygon points="1,8.5 16,16 16,33 1,25.5" fill="#8b5cf6" />
      <polygon points="16,16 31,8.5 31,25.5 16,33" fill="#5b21b6" />
      <polygon points="16,5.5 22,8.5 16,11.5 10,8.5" fill="#ffffff" />
    </svg>
  );
}

export async function ogImage({ eyebrow, title, line }: OgCard) {
  const [anybody, dmSans, mono, monoBold] = await fonts;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 72px 52px",
          backgroundColor: "#ffffff",
          backgroundImage: `linear-gradient(rgb(${NEON} / 0.07) 1px, transparent 1px), linear-gradient(90deg, rgb(${NEON} / 0.07) 1px, transparent 1px)`,
          backgroundSize: "48px 48px",
          color: INK,
          fontFamily: "DM Sans",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <Cube size={52} />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontFamily: "Anybody", fontSize: 34, letterSpacing: -0.5, lineHeight: 1 }}>Spectrum Web Co</span>
              <span style={{ fontFamily: "Space Mono", fontSize: 16, color: SOFT, letterSpacing: 2, marginTop: 6 }}>SOFTWARE ENGINEERING COLLECTIVE</span>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 18px",
              border: `2px solid rgb(${NEON} / 0.55)`,
              backgroundColor: `rgb(${NEON} / 0.08)`,
              boxShadow: `0 0 24px rgb(${NEON} / 0.45)`,
              color: VIOLET,
              fontFamily: "Space Mono",
              fontWeight: 700,
              fontSize: 20,
              letterSpacing: 2,
              textTransform: "uppercase",
            }}
          >
            {eyebrow}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 1000 }}>
          <div
            style={{
              fontFamily: "Anybody",
              fontSize: titleSize(title),
              lineHeight: 0.98,
              letterSpacing: -2,
              color: INK,
              textShadow: `0 0 28px rgb(${NEON} / 0.28)`,
            }}
          >
            {title}
          </div>
          {line ? <div style={{ marginTop: 26, fontSize: 30, lineHeight: 1.3, color: SOFT, maxWidth: 960 }}>{line}</div> : null}
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: "Space Mono", fontSize: 20, color: SOFT }}>
          <span style={{ color: VIOLET, fontWeight: 700 }}>spectrumweb.co</span>
          <span>AI · WEB3 · SYDNEY, AUSTRALIA</span>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 10, display: "flex", backgroundImage: "linear-gradient(90deg, #c3aefc, #8b5cf6, #5b21b6)" }} />
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Anybody", data: anybody, weight: 800, style: "normal" },
        { name: "DM Sans", data: dmSans, weight: 500, style: "normal" },
        { name: "Space Mono", data: mono, weight: 400, style: "normal" },
        { name: "Space Mono", data: monoBold, weight: 700, style: "normal" },
      ],
    },
  );
}
