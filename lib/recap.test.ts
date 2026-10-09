import { describe, expect, it } from "vitest";
import type { Meeting } from "./meetings";
import { render } from "@react-email/components";
import { createElement } from "react";
import MeetingRecap, { subject, VOICE_NOTE } from "../emails/MeetingRecap";
import MeetingResource, { subject as resourceSubject } from "../emails/MeetingResource";
import { hostSummary, keyExcerpts, parseRecap, readTavusEvent, recapEmail, voiceRecapEmail, type Turn } from "./recap";
import { paceLine } from "../convex/lib/draft";

const filled = {
  summary: "Priya runs a logistics firm and wants a stalled dispatch tool production-ready.",
  who: "Priya Raman, CTO at Harbour Logistics",
  goals: "Get the triage tool handling real delivery exceptions",
  users: "Dispatch staff",
  current_state: "Half-built prototype that works in demos",
  constraints: "Must integrate with their TMS",
  timeline: "Before peak season in November",
  budget_range: "Not volunteered",
  decision_makers: "Priya and the COO",
  risks: "NOTFOUND",
  next_step: "Send a written monthly scope for hardening the prototype",
  candidate_architecture: "Next.js front end on the existing TMS API, with a small queue for exception triage",
  first_slice: "Harden the prototype exception feed against live TMS data",
  follow_up_questions: ["Which TMS do you run?", "  ", "Who owns the prototype code today?"],
};

const transcript: Turn[] = [
  { role: "assistant", content: "Hi Priya, great to meet you. What are you working on?" },
  { role: "user", content: "We need a dispatch tool that triages delivery exceptions for our staff." },
  { role: "user", content: "Right now it's a half-built prototype that only works in demos." },
  { role: "user", content: "We want it live before peak season, so within three months." },
  { role: "user", content: "My co-founder and I decide together." },
  {
    role: "assistant",
    content:
      "Just so I've got it right, you need the half-built triage tool production-ready before peak season, and you and your co-founder decide. Have I got that right?",
  },
  { role: "user", content: "Yes." },
];

const meeting: Meeting = {
  _id: "m1",
  name: "Priya Raman",
  email: "priya@example.com",
  company: "Harbour Logistics",
  topic: "Ship a Product",
  notes: "Dispatch tool",
  mode: "scheduled",
  startsAt: Date.UTC(2026, 9, 9, 0, 30),
  endsAt: Date.UTC(2026, 9, 9, 1, 0),
  timezone: "Australia/Sydney",
  status: "completed",
  lastError: "",
  transcript,
};

describe("parseRecap", () => {
  it("maps Tavus parameters to recap fields and drops empty markers", () => {
    expect(parseRecap(filled)).toEqual({
      summary: filled.summary,
      who: filled.who,
      goals: filled.goals,
      users: filled.users,
      currentState: filled.current_state,
      constraints: filled.constraints,
      timeline: filled.timeline,
      decisionMakers: filled.decision_makers,
      nextStep: filled.next_step,
      candidateArchitecture: filled.candidate_architecture,
      firstSlice: filled.first_slice,
      questions: ["Which TMS do you run?", "Who owns the prototype code today?"],
    });
  });

  it("splits questions sent as one string and caps lengths", () => {
    const recap = parseRecap({ summary: "x".repeat(5000), follow_up_questions: "1. Who signs off? 2. What's the deadline?\n- Any budget range?" });
    expect(recap?.summary).toHaveLength(1200);
    expect(recap?.questions).toEqual(["Who signs off?", "What's the deadline?", "Any budget range?"]);
  });

  it("returns null when nothing useful came back", () => {
    expect(parseRecap({ summary: "Not discussed", who: "", follow_up_questions: [] })).toBeNull();
    expect(parseRecap(null)).toBeNull();
    expect(parseRecap(["summary"])).toBeNull();
  });
});

describe("readTavusEvent", () => {
  it("ignores payloads without a conversation or event", () => {
    expect(readTavusEvent({})).toBeNull();
    expect(readTavusEvent("nope")).toBeNull();
    expect(readTavusEvent({ conversation_id: "c1" })).toBeNull();
  });

  it("normalises the transcript", () => {
    expect(
      readTavusEvent({
        conversation_id: "c1",
        event_type: "application.transcription_ready",
        properties: {
          transcript: [
            { role: "system", content: "prompt" },
            { role: "assistant", content: "Hi", timestamp: 1 },
            { role: "user", content: "" },
            { role: "user", content: "Hello", participant_name: "Priya" },
          ],
        },
      }),
    ).toEqual({
      conversationId: "c1",
      event: "application.transcription_ready",
      transcript: [
        { role: "assistant", content: "Hi" },
        { role: "user", content: "Hello" },
      ],
    });
  });

  it("reads the recap delivered by the post-call action", () => {
    const event = readTavusEvent({ conversation_id: "c1", event_type: "spectrum.intro_call_recap", properties: { recap: filled } });
    expect(event).toMatchObject({ conversationId: "c1", event: "spectrum.intro_call_recap", recap: { summary: filled.summary } });
    expect(readTavusEvent({ conversation_id: "c1", event_type: "spectrum.intro_call_recap", properties: { recap: {} } })).toEqual({
      conversationId: "c1",
      event: "spectrum.intro_call_recap",
      recapError: "recap_empty",
    });
  });

  it("recovers the recap from the post-call action report, or records why it failed", () => {
    const body = JSON.stringify({ conversation_id: "c1", event_type: "spectrum.intro_call_recap", properties: { recap: filled } });
    const report = (status: string, requestBody?: string, tool = "swc_intro_call_recap") => ({
      conversation_id: "c1",
      event_type: "application.post_call_action_executed",
      properties: { tool_name: tool, status, request: { body: requestBody } },
    });
    expect(readTavusEvent(report("error", body))).toMatchObject({ event: "spectrum.intro_call_recap", recap: { who: filled.who } });
    expect(readTavusEvent(report("timeout"))).toEqual({ conversationId: "c1", event: "spectrum.intro_call_recap", recapError: "recap_timeout" });
    expect(readTavusEvent(report("success", "{not json"))).toEqual({ conversationId: "c1", event: "application.post_call_action_executed" });
    expect(readTavusEvent(report("error", body, "someone_else"))).toEqual({ conversationId: "c1", event: "application.post_call_action_executed" });
  });

  it("maps perception analysis to its text and ignores canvas interactions", () => {
    expect(
      readTavusEvent({
        conversation_id: "c1",
        event_type: "application.perception_analysis",
        properties: { analysis: "Priya shared a dashboard with live charts." },
      }),
    ).toEqual({ conversationId: "c1", event: "application.perception_analysis", perception: "Priya shared a dashboard with live charts." });
    expect(
      readTavusEvent({ conversation_id: "c1", event_type: "canvas.interaction", properties: { action: "open" } }),
    ).toEqual({ conversationId: "c1", event: "canvas.interaction" });
  });
});

describe("fallback extraction", () => {
  it("pulls key excerpts from what the visitor said and lists the gaps", () => {
    const { excerpts, gaps } = keyExcerpts(transcript);
    const labels = excerpts.map((excerpt) => excerpt.label);
    expect(labels).toEqual(expect.arrayContaining(["What they want", "Current state", "Timeline", "Decision makers"]));
    expect(labels).not.toContain("Budget range");
    expect(excerpts.find((excerpt) => excerpt.label === "Decision makers")?.quotes).toEqual(["My co-founder and I decide together."]);
    expect(gaps).toContain("Is there a budget range they're working within?");
    expect(excerpts.flatMap((excerpt) => excerpt.quotes).join(" ")).not.toContain("great to meet you");
  });

  it("finds the host's playback summary, spoken or read back from the card, but not the pace holding line", () => {
    expect(hostSummary(transcript)).toMatch(/^Just so I've got it right/);
    expect(hostSummary(transcript.slice(0, 2))).toBeUndefined();
    const readback: Turn = {
      role: "assistant",
      content: "The goal is one screen that replaces the spreadsheet. Correct one line if I've got that wrong. This is a draft. Ove confirms it in writing.",
    };
    expect(hostSummary([...transcript.slice(0, 2), readback])).toBe(readback.content);
    // A rushed call that ends on the pace cue has promised a playback without giving one.
    const holding: Turn = { role: "assistant", content: paceLine({ cue: "rushed", endsAt: 0, now: 0, draft: {} }).say };
    expect(holding.content).toContain("correct one line");
    expect(hostSummary([...transcript.slice(0, 2), holding])).toBeUndefined();
  });
});

describe("recapEmail", () => {
  it("uses the Tavus analysis when there is one", () => {
    const props = recapEmail({ ...meeting, recap: { summary: "Structured" } });
    expect(props).toMatchObject({ name: "Priya Raman", company: "Harbour Logistics", analysis: { summary: "Structured" } });
    expect(props.excerpts).toBeUndefined();
    expect(props.when).toContain("October");
  });

  it("falls back to excerpts, gaps and a labelled reason", () => {
    const props = recapEmail({ ...meeting, recapError: "recap_timeout" });
    expect(props.analysis).toBeUndefined();
    expect(props.excerpts?.length).toBeGreaterThan(0);
    expect(props.questions?.length).toBeGreaterThan(0);
    expect(props.fallbackReason).toBe("Tavus's post-call analysis failed (timeout)");
    expect(recapEmail(meeting).fallbackReason).toBe("Tavus's post-call analysis didn't arrive in time");
  });
});

describe("voiceRecapEmail", () => {
  const voiceTranscript: Turn[] = [
    { role: "assistant", content: "This is a voice-only follow-up." },
    { role: "user", content: "We need the dispatch tool to triage delivery exceptions for our staff." },
  ];

  it("builds from the voice transcript and recap, never the Meet ones", () => {
    const props = voiceRecapEmail({
      ...meeting,
      recap: { summary: "Meet recap" },
      voiceTranscript,
      voiceRecap: { summary: "Voice recap" },
    });
    expect(props).toMatchObject({ channel: "voice", analysis: { summary: "Voice recap" }, transcript: voiceTranscript });
    expect(props.excerpts).toBeUndefined();
    expect(subject(props)).toBe("Voice follow-up recap: Priya Raman — Ship a Product");
    expect(subject(recapEmail(meeting))).toBe("Intro call recap: Priya Raman — Ship a Product");
    expect(recapEmail(meeting).channel).toBeUndefined();
  });

  it("falls back to voice excerpts with the voice error", () => {
    const props = voiceRecapEmail({ ...meeting, recap: { summary: "Meet recap" }, voiceTranscript, voiceRecapError: "recap_timeout" });
    expect(props.analysis).toBeUndefined();
    expect(props.excerpts?.length).toBeGreaterThan(0);
    expect(props.fallbackReason).toBe("Tavus's post-call analysis failed (timeout)");
    expect(voiceRecapEmail({ ...meeting, voiceTranscript }).fallbackReason).toBe("Tavus's post-call analysis didn't arrive in time");
  });

  it("renders the audio-only follow-up line and title", async () => {
    const out = await render(createElement(MeetingRecap, voiceRecapEmail({ ...meeting, voiceTranscript, voiceRecap: { summary: "Voice recap" } })));
    expect(out).toContain(VOICE_NOTE);
    expect(out).toContain("Voice follow-up recap: Priya");
    expect(out).toContain("Voice recap");
    const meet = await render(createElement(MeetingRecap, recapEmail({ ...meeting, recap: { summary: "Meet recap" } })));
    expect(meet).not.toContain(VOICE_NOTE);
    expect(meet).toContain("Intro call recap: Priya");
  });
});

describe("MeetingRecap email", () => {
  const html = (recap: Meeting["recap"]) => render(createElement(MeetingRecap, recapEmail({ ...meeting, recap })));

  it("renders the draft architecture and first slice with the written-confirmation note", async () => {
    const out = await html(parseRecap(filled) ?? undefined);
    expect(out).toContain("Candidate architecture (draft)");
    expect(out).toContain(filled.candidate_architecture);
    expect(out).toContain("First slice (draft)");
    expect(out).toContain(filled.first_slice);
    expect(out).toContain("Ove confirms the architecture and scope in writing");
  });

  it("renders both positions from the draft card", async () => {
    const out = await render(
      createElement(
        MeetingRecap,
        recapEmail({
          ...meeting,
          draft: { askNext: "Sam", splitA: "Ship the form first", splitB: "Leave the calendar until Ove writes" },
        }),
      ),
    );
    expect(out).toContain("Ask next");
    expect(out).toContain("Sam");
    expect(out).toContain("Ship the form first");
    expect(out).toContain("Leave the calendar until Ove writes");
    expect(out).toContain("Not a commitment");
  });

  it("renders without the draft block when the fields are missing", async () => {
    const out = await html({ summary: "Structured", who: "Priya" });
    expect(out).toContain("Structured");
    expect(out).not.toContain("Candidate architecture (draft)");
    expect(out).not.toContain("First slice (draft)");
  });
});

describe("MeetingResource email", () => {
  it("links the deck and the card with the draft-not-commitment line", async () => {
    const deckUrl = "https://example.test/ming/presentations/video-intake.pdf";
    const cardUrl = "https://example.test/meetings/abababababababababababababababab";
    expect(resourceSubject({ planTitle: "Video intake" })).toContain("Video intake");
    const out = await render(
      createElement(MeetingResource, { name: "Priya Raman", planTitle: "Video intake", deckUrl, cardUrl }),
    );
    expect(out).toContain(deckUrl);
    expect(out).toContain(cardUrl);
    expect(out).toContain("draft, not a commitment");
  });
});

describe("MeetingRecap pipeline fields", () => {
  const enriched: Meeting = {
    ...meeting,
    perceptionAnalysis: "Priya shared a dashboard with live delivery charts.",
    draft: { observedOnScreen: "dashboard: live delivery charts", preferredContact: "email", preferredTimes: "Tuesday afternoon" },
  };

  it("passes perception, screen and follow-up fields from the meeting into the email props", () => {
    expect(recapEmail(enriched)).toMatchObject({
      perceptionAnalysis: "Priya shared a dashboard with live delivery charts.",
      card: {
        observedOnScreen: "dashboard: live delivery charts",
        preferredContact: "email",
        preferredTimes: "Tuesday afternoon",
      },
    });
    expect(recapEmail(meeting).perceptionAnalysis).toBeUndefined();
  });

  it("renders What Ming noticed, Seen on screen and Follow-up only when present", async () => {
    const full = await render(createElement(MeetingRecap, recapEmail(enriched)));
    expect(full).toContain("What Ming noticed");
    expect(full).toContain("Priya shared a dashboard with live delivery charts.");
    expect(full).toContain("Seen on screen");
    expect(full).toContain("dashboard: live delivery charts");
    expect(full).toContain("Follow-up");
    expect(full).toContain("by email Tuesday afternoon");
    const bare = await render(createElement(MeetingRecap, recapEmail(meeting)));
    expect(bare).not.toContain("What Ming noticed");
    expect(bare).not.toContain("Seen on screen");
    expect(bare).not.toContain("Follow-up");
  });
});
