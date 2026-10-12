"use client";

import type { CSSProperties } from "react";
import { colors, fonts } from "@/emails/theme";
import type { CallAgendaData } from "@/lib/call-agenda";

const frame: CSSProperties = {
  position: "relative",
  borderRadius: 12,
  background: colors.white,
  border: `1px solid ${colors.line}`,
  boxShadow: "0 10px 24px -16px rgba(26,15,51,0.6)",
  padding: "12px 14px",
};

const eyebrow: CSSProperties = {
  margin: "0 0 8px",
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: colors.violet600,
  fontFamily: fonts.sans,
};

const PHASE_COPY = {
  discovery: "Discovery",
  wrap: "Wrap-up and playback",
  over: "Call time over",
} as const;

export function CallAgenda({ agenda, narrow, compact = false }: { agenda: CallAgendaData | null; narrow: boolean; compact?: boolean }) {
  if (agenda === null) return null;
  const count = `${agenda.answered} of ${agenda.total} questions covered`;
  // Never a zero/negative or post-call minutes line: past the end the phase
  // ("Call time over") carries the meaning on its own.
  const minutes =
    agenda.minutesLeft === null || agenda.minutesLeft <= 0 || agenda.phase === "over"
      ? null
      : agenda.minutesLeft === 1
        ? "About 1 minute left"
        : `About ${agenda.minutesLeft} minutes left`;
  // Pinned-stage variant: one count-only live line (phase, N of 8, minutes;
  // never a seconds ticker) for the narrow sticky region. The full variant
  // below keeps the progress bar and next question.
  if (compact) {
    const short = `${agenda.answered} of ${agenda.total}`;
    const line = minutes ? `${PHASE_COPY[agenda.phase]} · ${short} · ${minutes}` : `${PHASE_COPY[agenda.phase]} · ${short}`;
    return (
      <section aria-label="Call agenda" data-layout={narrow ? "stacked" : "side"} data-compact="true" style={{ ...frame, padding: "8px 12px" }}>
        <p role="status" aria-live="polite" aria-atomic="true" style={{ margin: 0, fontSize: 13, lineHeight: 1.5, overflowWrap: "anywhere", color: colors.ink, fontFamily: fonts.sans }}>
          {line}
        </p>
      </section>
    );
  }
  return (
    <section aria-label="Call agenda" data-layout={narrow ? "stacked" : "side"} style={frame}>
      <p style={eyebrow}>Call agenda</p>
      <div
        role="progressbar"
        aria-label={count}
        aria-valuemin={0}
        aria-valuemax={agenda.total}
        aria-valuenow={agenda.answered}
        style={{
          height: 8,
          borderRadius: 999,
          background: colors.line,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: agenda.total === 0 ? "0%" : `${(agenda.answered / agenda.total) * 100}%`,
            height: "100%",
            borderRadius: 999,
            background: colors.violet600,
          }}
        />
      </div>
      <p
        aria-live="polite"
        aria-atomic="true"
        style={{
          margin: "8px 0 0",
          fontSize: narrow ? 13 : 12,
          lineHeight: 1.6,
          overflowWrap: "anywhere",
          color: colors.ink,
          fontFamily: fonts.sans,
        }}
      >
        {count} — {PHASE_COPY[agenda.phase]}
      </p>
      {agenda.next ? (
        <p
          style={{
            margin: "4px 0 0",
            fontSize: narrow ? 13 : 12,
            lineHeight: 1.6,
            overflowWrap: "anywhere",
            color: colors.inkSoft,
            fontFamily: fonts.sans,
          }}
        >
          Next: {agenda.next}
        </p>
      ) : null}
      {minutes ? (
        <p
          style={{
            margin: "4px 0 0",
            fontSize: narrow ? 13 : 12,
            lineHeight: 1.6,
            overflowWrap: "anywhere",
            color: colors.inkSoft,
            fontFamily: fonts.sans,
          }}
        >
          {minutes}
        </p>
      ) : null}
    </section>
  );
}
