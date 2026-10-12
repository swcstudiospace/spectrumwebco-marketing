import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { colors } from "../emails/theme";
import { DISCOVERY_CHECKLIST } from "./discovery-checklist";
import { buildCallAgenda, type CallAgendaData } from "./call-agenda";
import { CallAgenda } from "../components/draft/CallAgenda";

const el = React.createElement;
const NOW = 1_700_000_000_000;
const MIN = 60_000;

const PARTIAL = {
  goal: "One recap lands in the inbox",
  constraints: "Only the studio crew may use it",
};

function agendaFor(draft: typeof PARTIAL, endsAt?: number | null): CallAgendaData {
  const agenda = buildCallAgenda({ draft, endsAt: endsAt ?? null, now: NOW });
  expect(agenda).not.toBeNull();
  if (!agenda) throw new Error("expected an agenda");
  return agenda;
}

function liveRegion(markup: string): string {
  const match = markup.match(/<p\b[^>]*aria-live="polite"[^>]*>([\s\S]*?)<\/p>/);
  expect(match).not.toBeNull();
  return match?.[1] ?? "";
}

describe("CallAgenda", () => {
  it("carries progressbar semantics with the real count", () => {
    const markup = renderToStaticMarkup(el(CallAgenda, { agenda: agendaFor(PARTIAL), narrow: false }));
    expect(markup).toContain('role="progressbar"');
    expect(markup).toContain('aria-valuenow="3"');
    expect(markup).toContain('aria-valuemax="8"');
    expect(markup).toContain("3 of 8 questions covered");
  });

  it("shows the next question and the discovery phase", () => {
    const markup = renderToStaticMarkup(el(CallAgenda, { agenda: agendaFor(PARTIAL), narrow: false }));
    expect(markup).toContain(DISCOVERY_CHECKLIST[2].question);
    expect(markup).toContain("Discovery");
  });

  it("shows wrap-up copy at the wrap boundary and no next question when done", () => {
    const wrap = renderToStaticMarkup(
      el(CallAgenda, { agenda: agendaFor(PARTIAL, NOW + 5 * MIN), narrow: false }),
    );
    expect(wrap).toContain("Wrap-up and playback");
    const full = buildCallAgenda({
      draft: {
        ...PARTIAL,
        observedOnScreen: "A landing page with a signup form",
        candidateArchitecture: "A small service beside the site",
        firstSlice: "A single recap email",
        preferredTimes: "Evenings suit us",
        preferredContact: "Email suits us",
      },
      now: NOW,
    });
    expect(full?.next).toBeNull();
    const done = renderToStaticMarkup(el(CallAgenda, { agenda: full, narrow: false }));
    expect(done).toContain("8 of 8 questions covered");
    expect(done).not.toContain("Next:");
  });

  it("shows the minutes line only when the scheduled end is known", () => {
    const timed = renderToStaticMarkup(
      el(CallAgenda, { agenda: agendaFor(PARTIAL, NOW + 14 * MIN), narrow: false }),
    );
    expect(timed).toContain("About 14 minutes left");
    const untimed = renderToStaticMarkup(el(CallAgenda, { agenda: agendaFor(PARTIAL), narrow: false }));
    expect(untimed).not.toContain("minutes left");
    expect(untimed).not.toContain("minute left");
    const singular = renderToStaticMarkup(
      el(CallAgenda, { agenda: agendaFor(PARTIAL, NOW + 1), narrow: false }),
    );
    expect(singular).toContain("About 1 minute left");
  });

  it("announces the count politely and never the clock", () => {
    const markup = renderToStaticMarkup(
      el(CallAgenda, { agenda: agendaFor(PARTIAL, NOW + 14 * MIN), narrow: false }),
    );
    expect(markup.match(/aria-live="polite"/g)).toHaveLength(1);
    expect(markup).toContain('aria-atomic="true"');
    const region = liveRegion(markup);
    expect(region).toContain("3 of 8 questions covered");
    expect(region).not.toContain("minutes left");
    expect(region).not.toContain("minute left");
  });

  it("has no seconds or ticking content", () => {
    const markup = renderToStaticMarkup(
      el(CallAgenda, { agenda: agendaFor(PARTIAL, NOW + 14 * MIN), narrow: true }),
    );
    expect(markup.toLowerCase()).not.toContain("second");
    expect(markup.toLowerCase()).not.toContain("tick");
    expect(markup).not.toContain("position:absolute");
    expect(markup).not.toContain("position:fixed");
  });

  it("uses brand tokens and marks both layouts", () => {
    const narrow = renderToStaticMarkup(el(CallAgenda, { agenda: agendaFor(PARTIAL), narrow: true }));
    expect(narrow).toContain(colors.violet600);
    expect(narrow).toContain(colors.white);
    expect(narrow).toContain(colors.line);
    expect(narrow).toContain('data-layout="stacked"');
    const wide = renderToStaticMarkup(el(CallAgenda, { agenda: agendaFor(PARTIAL), narrow: false }));
    expect(wide).toContain('data-layout="side"');
  });

  it("renders empty markup without data", () => {
    expect(renderToStaticMarkup(el(CallAgenda, { agenda: null, narrow: false }))).toBe("");
    expect(renderToStaticMarkup(el(CallAgenda, { agenda: null, narrow: true }))).toBe("");
  });
});

describe("CallAgenda end-of-call boundaries", () => {
  it("shows wrap copy with no minutes line exactly at the scheduled end", () => {
    const markup = renderToStaticMarkup(el(CallAgenda, { agenda: agendaFor(PARTIAL, NOW), narrow: false }));
    expect(markup).toContain("Wrap-up and playback");
    expect(markup).not.toContain("minutes left");
    expect(markup).not.toContain("minute left");
  });

  it("shows over copy with no minutes line one minute past the end", () => {
    const markup = renderToStaticMarkup(
      el(CallAgenda, { agenda: agendaFor(PARTIAL, NOW - MIN), narrow: false }),
    );
    expect(markup).toContain("Call time over");
    expect(markup).not.toContain("minutes left");
    expect(markup).not.toContain("minute left");
  });

  it("keeps the minutes line at 8:00 remaining and drops it after the wrap edge", () => {
    const atEdge = renderToStaticMarkup(
      el(CallAgenda, { agenda: agendaFor(PARTIAL, NOW + 8 * MIN), narrow: false }),
    );
    expect(atEdge).toContain("Wrap-up and playback");
    expect(atEdge).toContain("About 8 minutes left");
    const aboveEdge = renderToStaticMarkup(
      el(CallAgenda, { agenda: agendaFor(PARTIAL, NOW + 8 * MIN + 1), narrow: false }),
    );
    expect(aboveEdge).toContain("Discovery");
    expect(aboveEdge).toContain("About 9 minutes left");
  });
});

describe("CallAgenda compact variant", () => {
  it("keeps phase and count in the live region with the clock outside it", () => {
    const markup = renderToStaticMarkup(
      el(CallAgenda, { agenda: agendaFor(PARTIAL, NOW + 14 * MIN), narrow: true, compact: true }),
    );
    expect(markup).toContain('data-compact="true"');
    expect(markup).toContain("Discovery");
    expect(markup).toContain("3 of 8");
    expect(markup).not.toContain("Next:");
    expect(markup).not.toContain('role="progressbar"');
    expect(markup.match(/aria-live="polite"/g)).toHaveLength(1);
    const region = liveRegion(markup);
    expect(region).toContain("Discovery");
    expect(region).toContain("3 of 8");
    expect(region).not.toContain("minutes left");
    expect(region).not.toContain("minute left");
    expect(markup).toContain("About 14 minutes left");
  });

  it("drops the minutes part when the scheduled end is unknown", () => {
    const markup = renderToStaticMarkup(
      el(CallAgenda, { agenda: agendaFor(PARTIAL), narrow: true, compact: true }),
    );
    expect(markup).toContain("3 of 8");
    expect(markup).not.toContain("minutes left");
    expect(markup).not.toContain("minute left");
  });

  it("renders empty markup without data", () => {
    expect(renderToStaticMarkup(el(CallAgenda, { agenda: null, narrow: true, compact: true }))).toBe("");
  });
});
