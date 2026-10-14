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
};
