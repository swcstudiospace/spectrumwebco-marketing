import { AGENT } from "@/convex/lib/site";
import type { PlanId } from "@/lib/ming-plans";

export type FlowStep = { step: string; role: string; desc: string };

// Four-step dataflow sketches shown beside each build plan on the draft-notes page. They mirror the wording of
// BUILD_PLANS and are illustrative like the plans: the shape of a candidate build, never a quote, timeline or commitment.
// Typed by PlanId so adding a plan without a flow fails the type check.
export const PLAN_FLOWS: Record<PlanId, readonly FlowStep[]> = {
  "video-intake": [
    { step: "1. Intake", role: "Next.js on Vercel", desc: "A booking page and one intake form" },
    { step: "2. Workflow", role: "Convex", desc: "Owns the meeting workflow, retries and the live draft notes" },
    { step: "3. SI video meeting", role: "Tavus", desc: `${AGENT} meets the visitor in an embedded video room on this site` },
    { step: "4. Written recap", role: "Resend", desc: "One recap email and a notes page the visitor can open" },
  ],
  "convex-and-supabase": [
    { step: "1. App", role: "Next.js on Vercel", desc: "The web app and its API routes" },
    { step: "2. Durable records", role: "Supabase", desc: "Accounts and the records that have to last" },
    { step: "3. Timed work", role: "Convex", desc: "Background jobs, retries and live status" },
    { step: "4. Operator view", role: "One screen", desc: "An operator sees a job finish or retry" },
  ],
  "rag-assistant": [
    { step: "1. Question", role: "Next.js assistant", desc: "One question path for the visitor" },
    { step: "2. Models", role: "Vercel AI Gateway", desc: "Model calls go through one gateway" },
    { step: "3. Retrieval", role: "Documents you already own", desc: "Retrieval only over that document set" },
    { step: "4. Cited answer", role: "Source shown", desc: "The answer shows where it came from, and changes no data" },
  ],
  "consented-voice": [
    { step: "1. Consent", role: "The visitor asks", desc: "Someone who already asked to talk" },
    { step: "2. Room", role: "Convex action", desc: "Creates the session and records the link" },
    { step: "3. Voice session", role: "Tavus audio-only room", desc: "Audio only, not a call on the phone network" },
    { step: "4. Recap", role: "Written to Ove", desc: "One recap, and a real phone call stays with Ove" },
  ],
  "member-dashboard": [
    { step: "1. Sign-in", role: "Passwordless", desc: "No password for members" },
    { step: "2. Records", role: "Supabase", desc: "Accounts and the records that have to last" },
    { step: "3. Live status", role: "Convex", desc: "Status that updates as work happens" },
    { step: "4. One screen", role: "Next.js on Vercel", desc: "One role, one screen and one approval step" },
  ],
  "omega-prime": [
    { step: "1. Loop", role: "One Python process", desc: "The Hermes loop and the oh-my-pi harness in one process" },
    { step: "2. Tools", role: "MCP tool host", desc: "One roster that shows what is enabled" },
    { step: "3. Prime", role: "Left off", desc: "Prime capabilities stay off until one family is confirmed" },
    { step: "4. Readiness", role: "Local check", desc: "One local readiness check before anyone calls it live" },
  ],
  "agent-substrate": [
    { step: "1. Task key", role: "Graph ID", desc: "One Graph ID for the ask" },
    { step: "2. Brief", role: "MCP server", desc: "One brief two agents can both read" },
    { step: "3. Ledger", role: "Append-only events", desc: "One event both agents can see" },
    { step: "4. Source of truth", role: "Notion and Linear", desc: "The index is a cache. Notion and Linear stay the record" },
  ],
  "agent-swarm": [
    { step: "1. Brief", role: "Orchestrator", desc: "One brief becomes a task graph" },
    { step: "2. Specialist", role: "One writer", desc: "One specialist owns one artifact" },
    { step: "3. Gate", role: "Fail closed", desc: "Nothing is promoted without a verdict" },
    { step: "4. Person", role: "Irreversible calls", desc: "A person keeps the merge and anything that cannot be undone" },
  ],
  "purple-team": [
    { step: "1. Permission", role: "Written scope", desc: "The engagement already has written permission" },
    { step: "2. Finding", role: "One row", desc: "One finding from that engagement" },
    { step: "3. Detection", role: "What should have seen it", desc: "One detection row beside the finding" },
    { step: "4. Ledger", role: "Verdict", desc: "One verdict and one posture ledger. Nothing on the target changes" },
  ],
  ming: [
    { step: "1. Booking", role: "Next.js on Vercel", desc: "One booking form" },
    { step: "2. Meeting", role: "Convex", desc: "The meeting and the draft card" },
    { step: "3. Room", role: "Tavus", desc: `${AGENT} in one embedded room on this site` },
    { step: "4. Recap", role: "Resend", desc: "One recap inbox" },
  ],
};

// Checked lookup by plan id: an id with no flow returns null, so no caller casts a missing flow into place.
export function flowFor(id: string): readonly FlowStep[] | null {
  return Object.prototype.hasOwnProperty.call(PLAN_FLOWS, id) ? PLAN_FLOWS[id as PlanId] : null;
}
