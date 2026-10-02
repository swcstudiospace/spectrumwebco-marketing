import type { CSSProperties } from "react";
import type { CubeTone } from "@/lib/iso";

const TOP = "50,0 100,25 50,50 0,25";
const LEFT = "0,25 50,50 50,108 0,83";
const RIGHT = "50,50 100,25 100,83 50,108";

type CubeProps = {
  tone?: CubeTone;
  className?: string;
  style?: CSSProperties;
  index?: number;
};

export function CubeSvg() {
  return (
    <svg className="cube__svg" viewBox="0 0 100 108" aria-hidden="true" focusable="false">
      <g className="cube__fill">
        <polygon className="cube__top" points={TOP} />
        <polygon className="cube__left" points={LEFT} />
        <polygon className="cube__right" points={RIGHT} />
      </g>
      <g className="cube__wire">
        <polygon points={TOP} />
        <polygon points={LEFT} />
        <polygon points={RIGHT} />
      </g>
    </svg>
  );
}

export function Cube({ tone = "lilac", className, style, index }: CubeProps) {
  return (
    <div
      className={["cube", `cube--${tone}`, className].filter(Boolean).join(" ")}
      style={style}
      data-cube={index}
    >
      <div className="cube__lift">
        <CubeSvg />
      </div>
    </div>
  );
}
