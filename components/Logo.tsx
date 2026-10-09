import type { CSSProperties } from "react";
import Link from "next/link";
import { site } from "@/lib/content";

export function LogoMark({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 32 34" aria-hidden="true" focusable="false">
      <polygon points="16,1 31,8.5 16,16 1,8.5" fill="var(--violet-300)" />
      <polygon points="1,8.5 16,16 16,33 1,25.5" fill="var(--violet-500)" />
      <polygon points="16,16 31,8.5 31,25.5 16,33" fill="var(--violet-700)" />
      <polygon points="16,5.5 22,8.5 16,11.5 10,8.5" fill="var(--white)" />
    </svg>
  );
}

const FACES = ["front", "back", "right", "left", "top", "bottom"] as const;

export function LogoCube({ className }: { className?: string }) {
  return (
    <span className={className ? `cube3d ${className}` : "cube3d"} aria-hidden="true">
      <span className="cube3d__iso">
        <span className="cube3d__spin" data-logo-spin>
          <span className="cube3d__body" data-logo-body>
            {FACES.map((face) => (
              <i key={face} className={`cube3d__face cube3d__face--${face}`} />
            ))}
          </span>
        </span>
      </span>
    </span>
  );
}

export function Logo() {
  return (
    <Link href="/" className="logo" aria-label={`${site.brand} — home`}>
      <LogoCube className="logo__mark" />
      <span className="logo__word">{site.brand}</span>
    </Link>
  );
}
