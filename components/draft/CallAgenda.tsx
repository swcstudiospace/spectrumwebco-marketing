"use client";

import { useState, type CSSProperties } from "react";
import type { CallAgendaData } from "@/lib/call-agenda";
import {
  GLASS_TEXT,
  GLASS_TEXT_SECONDARY,
  glassProgressFill,
  glassProgressTrack,
} from "./glass";
import { PanelShell } from "./OrbitPanels";

const line: CSSProperties = {
  margin: "8px 0 0",
  fontFamily: "inherit",
  fontSize: 13,
  fontWeight: 400,
  lineHeight: "20px",
  overflowWrap: "anywhere",
  color: GLASS_TEXT,
};

const PHASE_COPY = {
  discovery: "Discovery",
  wrap: "Wrap-up and playback",
  over: "Call time over",
} as const;

export function CallAgenda({
  agenda,
  narrow,
  bare = false,
}: {
  agenda: CallAgendaData | null;
  narrow: boolean;
  bare?: boolean;
}) {
  const [open, setOpen] = useState(true);
  return (
    <PanelShell
      id="call-agenda-body"
      label="Call agenda"
      open={open}
      onToggle={() => setOpen((was) => !was)}
      keepMounted
      bare={bare}
      layout={narrow ? "stacked" : "side"}
    >
      {agenda === null ? (
        <p aria-live="polite" aria-atomic="true" style={line}>
          The agenda appears once the call is under way.
        </p>
      ) : (
        <AgendaBody agenda={agenda} />
      )}
    </PanelShell>
  );
}

function AgendaBody({ agenda }: { agenda: CallAgendaData }) {
  const count = `${agenda.answered} of ${agenda.total} topics noted`;
  // Never a zero/negative or post-call minutes line: past the end the phase
  // ("Call time over") carries the meaning on its own.
  const minutes =
    agenda.minutesLeft === null || agenda.minutesLeft <= 0 || agenda.phase === "over"
      ? null
      : agenda.minutesLeft === 1
        ? "About 1 minute left"
        : `About ${agenda.minutesLeft} minutes left`;
  return (
    <>
      <div
        role="progressbar"
        aria-label={count}
        aria-valuemin={0}
        aria-valuemax={agenda.total}
        aria-valuenow={agenda.answered}
        style={{
          ...glassProgressTrack,
          marginTop: 8,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            ...glassProgressFill,
            width: agenda.total === 0 ? "0%" : `${(agenda.answered / agenda.total) * 100}%`,
          }}
        />
      </div>
      <p
        aria-live="polite"
        aria-atomic="true"
        style={{
          ...line,
          color: GLASS_TEXT_SECONDARY,
        }}
      >
        {count} — {PHASE_COPY[agenda.phase]}
      </p>
      {agenda.next ? (
        <p style={{ ...line, margin: "4px 0 0" }}>
          <span style={{ color: GLASS_TEXT_SECONDARY }}>Next:</span> {agenda.next}
        </p>
      ) : null}
      {minutes ? <p style={{ ...line, margin: "4px 0 0", color: GLASS_TEXT_SECONDARY }}>{minutes}</p> : null}
    </>
  );
}
