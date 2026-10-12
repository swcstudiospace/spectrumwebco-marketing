import {
  RECAP_EVENT,
  RECAP_PARAMS,
  RECAP_QUESTIONS_PARAM,
  RECAP_TEXT_KEYS,
  RECAP_TOOL,
  type Recap,
} from "@/convex/lib/recap";
import type { MeetingRecapExcerpt, MeetingRecapProps } from "@/emails/MeetingRecap";
import type { Meeting } from "@/lib/meetings";
import { shapeSpoken } from "@/lib/ming-plans";
import { whenLabel, ZONE } from "@/lib/slots";

export type Turn = { role: "user" | "assistant"; content: string };

export type TavusEvent = {
  conversationId: string;
  event: string;
  transcript?: Turn[];
  recap?: Recap;
  recapError?: string;
  perception?: string;
};

type Raw = {
  conversation_id?: unknown;
  event_type?: unknown;
  properties?: {
    transcript?: unknown;
    recap?: unknown;
    analysis?: unknown;
    tool_name?: unknown;
    status?: unknown;
    request?: { body?: unknown };
  };
};

const EMPTY =
  /^(notfound|not found|not discussed|not mentioned|not covered|not volunteered|not provided|not stated|not given|unknown|n\/?a|null|undefined|-+)\.?$/i;

const clean = (value: unknown, max: number) =>
  typeof value === "string" || typeof value === "number" ? String(value).replace(/\s+/g, " ").trim().slice(0, max) : "";

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

function listOf(value: unknown) {
  const items = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.replace(/\?\s+/g, "?\n").split(/\n+/)
      : [];
  return items
    .map((item) => clean(item, 300).replace(/^(?:[-*•]|\d+[.)])\s*/, ""))
    .filter((item) => item && !EMPTY.test(item))
    .slice(0, 8);
}

export function parseRecap(input: unknown): Recap | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const raw = input as Record<string, unknown>;
  const recap: Recap = {};
  for (const key of RECAP_TEXT_KEYS) {
    const value = clean(raw[RECAP_PARAMS[key]] ?? raw[key], 1200);
    if (value && !EMPTY.test(value)) recap[key] = value;
  }
  const questions = listOf(raw[RECAP_QUESTIONS_PARAM] ?? raw.questions);
  if (questions.length) recap.questions = questions;
  return Object.keys(recap).length ? recap : null;
}

function sentRecap(body: unknown) {
  let sent: unknown = body;
  if (typeof body === "string") {
    try {
      sent = JSON.parse(body);
    } catch {
      return null;
    }
  }
  const properties = sent && typeof sent === "object" ? (sent as { properties?: { recap?: unknown } }).properties : undefined;
  return parseRecap(properties?.recap);
}

export function readTavusEvent(body: unknown): TavusEvent | null {
  const raw = (body && typeof body === "object" ? body : {}) as Raw;
  const conversationId = typeof raw.conversation_id === "string" ? raw.conversation_id : "";
  const event = typeof raw.event_type === "string" ? raw.event_type : "";
  if (!conversationId || !event) return null;
  const props = raw.properties ?? {};

  if (event === "application.transcription_ready") {
    const turns = Array.isArray(props.transcript) ? (props.transcript as { role?: unknown; content?: unknown }[]) : [];
    return {
      conversationId,
      event,
      transcript: turns
        .filter((t) => (t?.role === "user" || t?.role === "assistant") && t.content)
        .map((t) => ({ role: t.role as Turn["role"], content: String(t.content) })),
    };
  }

  if (event === RECAP_EVENT) {
    const recap = parseRecap(props.recap);
    return recap ? { conversationId, event, recap } : { conversationId, event, recapError: "recap_empty" };
  }

  if (event === "application.post_call_action_executed" && props.tool_name === RECAP_TOOL) {
    const recap = sentRecap(props.request?.body);
    if (recap) return { conversationId, event: RECAP_EVENT, recap };
    const status = clean(props.status, 40) || "unknown";
    return status === "success" ? { conversationId, event } : { conversationId, event: RECAP_EVENT, recapError: `recap_${status}` };
  }

  if (event === "application.perception_analysis") {
    const perception = typeof props.analysis === "string" ? props.analysis.trim().slice(0, 2000) : "";
    return perception ? { conversationId, event, perception } : { conversationId, event };
  }

  if (event === "canvas.interaction") return { conversationId, event };
  return { conversationId, event };
}

const SIGNALS: { label: string; pattern: RegExp; ask: string }[] = [
  {
    label: "What they want",
    pattern: /\b(wants?|needs?|(?:i|we)['’]d like|would like|looking for|hoping|goals?|keen|trying to|build|hire|hiring|launch)\b/i,
    ask: "What outcome would make the first month a success?",
  },
  {
    label: "Users",
    pattern: /\b(users?|customers?|clients?|staff|patients|students|members|audience)\b/i,
    ask: "Who will use it day to day, and what do they do today without it?",
  },
  {
    label: "Current state",
    pattern: /\b(currently|today|right now|at the moment|still|existing|already|prototype|mvp|half[- ]built|stalled|paper|spreadsheets?|manual(?:ly)?)\b/i,
    ask: "What exists today: code, designs, data or a team?",
  },
  {
    label: "Timeline",
    pattern:
      /\b(deadline|launch|asap|urgent|weeks?|months?|quarter|q[1-4]|next year|this year|by (?:the )?(?:end|start|middle)|january|february|april|june|july|august|september|october|november|december)\b/i,
    ask: "Is there a date or event the timeline has to respect?",
  },
  {
    label: "Budget range",
    pattern: /(\$\s?\d|\b\d+\s?k\b|\bbudget\b|\baud\b|\bfunding\b|\bfunded\b|\braised\b)/i,
    ask: "Is there a budget range they're working within?",
  },
  {
    label: "Decision makers",
    pattern: /\b(decide|decision|sign[- ]?off|approv\w*|co-?founders?|board|ceo|cto|cfo|boss|manager|investors?)\b/i,
    ask: "Who else is involved in the decision, and who signs off?",
  },
  {
    label: "Risks and constraints",
    pattern: /\b(risks?|concern\w*|worr\w*|blockers?|stuck|problems?|issues?|constraints?|compliance|privacy|security|legacy|integrat\w*)\b/i,
    ask: "What could stop this from shipping, and what constraints apply?",
  },
];

export function keyExcerpts(transcript: Turn[]) {
  const said = transcript
    .filter((turn) => turn.role === "user")
    .map((turn) => turn.content.replace(/\s+/g, " ").trim())
    .filter((line) => line.length >= 12);
  const used = new Set<string>();
  const excerpts: MeetingRecapExcerpt[] = [];
  const gaps: string[] = [];
  for (const signal of SIGNALS) {
    const hits = said.filter((line) => signal.pattern.test(line));
    const picked = [...hits.filter((line) => !used.has(line)), ...hits.filter((line) => used.has(line))].slice(0, 2);
    picked.forEach((line) => used.add(line));
    if (picked.length) excerpts.push({ label: signal.label, quotes: picked.map((line) => clip(line, 280)) });
    else gaps.push(signal.ask);
  }
  return { excerpts, gaps };
}

// The last assistant turn that plays the call back: a spoken "have I got that right" style line, or the readback
// tool's own tail ("... Correct one line if I've got that wrong."). The pace holding line ("... you can correct one
// line.") promises a playback without giving one, so only the full tail counts.
export function hostSummary(transcript: Turn[]) {
  const summary = [...transcript]
    .reverse()
    .find(
      (turn) =>
        turn.role === "assistant" &&
        turn.content.length >= 60 &&
        /\b(recap|summari[sz]e|to confirm|so you['’]re|so you are|play (?:it|that) back|sounds like|i['’]ve got (?:it|that) right|have i got (?:it|that) right|correct one line if i['’]ve got (?:it|that) wrong)/i.test(turn.content),
    );
  return summary ? clip(summary.content.replace(/\s+/g, " ").trim(), 700) : undefined;
}

function fallbackReason(error?: string) {
  if (!error) return "Tavus's post-call analysis didn't arrive in time";
  if (error === "recap_empty") return "Tavus's post-call analysis came back empty";
  return `Tavus's post-call analysis failed (${error.replace(/^recap_/, "")})`;
}

// Cross-plan need: Meeting["draft"] in lib/meetings.ts (owned by plans 29-01
// and 29-03) should gain `confirmed?: string` so the owner recap can read the
// visitor's confirmation through the shared type. Until then this local
// extension carries it; the Convex draft already stores the field.
type DraftWithConfirmation = NonNullable<Meeting["draft"]> & { confirmed?: string };

function cardFrom(meeting: Meeting): MeetingRecapProps["card"] {
  const draft = (meeting.draft ?? {}) as DraftWithConfirmation;
  // Catalogue-titled chosen shape (D-08): shapeSpoken validates the stored
  // planId and choice, so a stale or unknown pair yields no label.
  const spoken = draft.planId && draft.shapeChoice ? shapeSpoken(draft.planId, draft.shapeChoice) : null;
  const card = {
    candidateArchitecture: meeting.draft?.candidateArchitecture,
    firstSlice: meeting.draft?.firstSlice,
    openQuestion: meeting.draft?.openQuestion,
    askNext: meeting.draft?.askNext,
    splitA: meeting.draft?.splitA,
    splitB: meeting.draft?.splitB,
    voiceUrl: meeting.voiceUrl,
    observedOnScreen: meeting.draft?.observedOnScreen,
    preferredContact: meeting.draft?.preferredContact,
    preferredTimes: meeting.draft?.preferredTimes,
    confirmed: draft.confirmed,
    chosenShape: spoken ? spoken.label : undefined,
  };
  return Object.values(card).some(Boolean) ? card : undefined;
}

type RecapSource = {
  transcript?: Turn[];
  recap?: Recap;
  recapError?: string;
  channel?: "voice";
};

function recapProps(meeting: Meeting, source: RecapSource): MeetingRecapProps {
  const transcript = (source.transcript ?? []).filter((turn) => turn.content.trim().length > 0);
  const start = new Date(source.channel === "voice" ? meeting.voiceStartsAt ?? NaN : meeting.startsAt);
  const base = {
    name: meeting.name,
    email: meeting.email,
    phone: meeting.phone,
    company: meeting.company,
    topic: meeting.topic,
    notes: meeting.notes,
    when: source.channel === "voice" && !Number.isFinite(start.getTime())
      ? "Voice start time unavailable (not recorded)"
      : whenLabel(start, ZONE),
    transcript,
    card: cardFrom(meeting),
    ...(source.channel ? { channel: source.channel } : { perceptionAnalysis: meeting.perceptionAnalysis }),
  };
  if (source.recap) return { ...base, analysis: source.recap };
  const { excerpts, gaps } = keyExcerpts(transcript);
  return {
    ...base,
    excerpts,
    questions: gaps,
    hostSummary: hostSummary(transcript),
    fallbackReason: fallbackReason(source.recapError),
  };
}

export function recapEmail(meeting: Meeting): MeetingRecapProps {
  return recapProps(meeting, { transcript: meeting.transcript, recap: meeting.recap, recapError: meeting.recapError });
}

// The audio-only follow-up room has its own transcript and analysis on the meeting.
export function voiceRecapEmail(meeting: Meeting): MeetingRecapProps {
  return recapProps(meeting, {
    transcript: meeting.voiceTranscript,
    recap: meeting.voiceRecap,
    recapError: meeting.voiceRecapError,
    channel: "voice",
  });
}
