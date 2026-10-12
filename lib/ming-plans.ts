export type BuildPlan = {
  id: string;
  title: string;
  spoken: string;
  firstSlice: string;
  openQuestions: readonly [string, string];
  boundaries: string;
  shapes: readonly [
    { id: "a"; label: string; spoken: string },
    { id: "b"; label: string; spoken: string },
  ];
};

const BOUNDARIES = "Draft only, not a commitment. Ove confirms the shape, commercial terms, delivery arrangements and staffing in writing.";

export const BUILD_PLANS = {
  "video-intake": {
    id: "video-intake",
    title: "Video intake",
    spoken:
      "As a first draft, I'd sketch this as a Next.js booking page on Vercel, Convex owning the meeting workflow, retries and the recap, Tavus hosting an embedded video room, and Resend for the recap email.",
    firstSlice: "The first slice is one form, one room, one agent and one recap inbox.",
    openQuestions: [
      "Which slot should that one form offer first?",
      "Which inbox should receive the one recap?",
    ],
    boundaries: BOUNDARIES,
    shapes: [
      {
        id: "a",
        label: "Room intake",
        spoken: "Next.js on Vercel for the form, Convex for the meeting workflow, Tavus hosting an embedded video room, and Resend for one recap.",
      },
      {
        id: "b",
        label: "Smaller form only",
        spoken: "A Next.js form that stores the booking, and the agent and room stay for Ove to confirm. Smaller than the full intake.",
      },
    ],
  },
  "convex-and-supabase": {
    id: "convex-and-supabase",
    title: "Convex and Supabase",
    spoken:
      "As a first draft, I'd put accounts and durable records in Supabase, and the timed work, retries and live status in Convex, with the web app on Next.js and Vercel.",
    firstSlice: "The first slice is one signed-in flow plus one background job an operator can see finish or retry.",
    openQuestions: [
      "Which signed-in flow should that first slice cover?",
      "Which background job should an operator be able to see finish or retry?",
    ],
    boundaries: BOUNDARIES,
    shapes: [
      {
        id: "a",
        label: "Split store",
        spoken: "Supabase for accounts and durable records. Convex for timed work, retries and live status. Next.js on Vercel for the app.",
      },
      {
        id: "b",
        label: "Defer the split",
        spoken:
          "Next.js on Vercel for one signed-in screen, and Ove confirms later whether accounts sit in Supabase and timed work sits in Convex.",
      },
    ],
  },
  "rag-assistant": {
    id: "rag-assistant",
    title: "RAG assistant",
    spoken:
      "As a first draft, I'd keep the assistant on Next.js, retrieve only over the documents you already own, and call models through the Vercel AI Gateway.",
    firstSlice:
      "The first slice is one document set and one question path that shows where the answer came from, with no action that changes data.",
    openQuestions: [
      "Which document set does the visitor already own?",
      "What should that one question path show as its source?",
    ],
    boundaries: BOUNDARIES,
    shapes: [
      {
        id: "a",
        label: "Cite the source",
        spoken:
          "A Next.js assistant that retrieves only over documents you already own, through the Vercel AI Gateway, and shows where the answer came from.",
      },
      {
        id: "b",
        label: "No retrieval yet",
        spoken: "A Next.js question box with no document retrieval in the first slice. Ove confirms before any knowledge base is attached.",
      },
    ],
  },
  "consented-voice": {
    id: "consented-voice",
    title: "Consented voice",
    spoken:
      "As a first draft, a voice follow-up is a Tavus audio-only session for someone who already asked to talk, not a call placed on the phone network.",
    firstSlice: "The first slice is one consented voice session and one recap to Ove. A real phone call stays with Ove.",
    openQuestions: ["Who already asked to talk?", "What should the recap to Ove cover from that session?"],
    boundaries: BOUNDARIES,
    shapes: [
      {
        id: "a",
        label: "Audio room",
        spoken: "A Tavus audio-only room for someone who already asked to talk. Not a call on the phone network.",
      },
      {
        id: "b",
        label: "Leave it with Ove",
        spoken: "No voice room. Ove follows up in writing, and a phone call stays with him.",
      },
    ],
  },
  "member-dashboard": {
    id: "member-dashboard",
    title: "Member dashboard",
    spoken:
      "As a first draft, I'd put the app on Next.js and Vercel, accounts and the records that have to last in Supabase, and live status in Convex. Sign-in would have no password.",
    firstSlice: "The first slice is one role, one screen that replaces the spreadsheet, and one workflow with its approval step.",
    openQuestions: [
      "Which one screen would remove the most manual work?",
      "What needs a recorded approval before it leaves the team?",
    ],
    boundaries: BOUNDARIES,
    shapes: [
      {
        id: "a",
        label: "Accounts and live status",
        spoken:
          "Next.js on Vercel for the app. Supabase for accounts and durable records. Convex for live status. One role and one screen.",
      },
      {
        id: "b",
        label: "One screen first",
        spoken:
          "A Next.js screen only. Ove confirms later whether accounts sit in Supabase and live status sits in Convex.",
      },
    ],
  },
} as const satisfies Record<string, BuildPlan>;

export type PlanId = keyof typeof BUILD_PLANS;

export function lookupPlan(id: string): BuildPlan | null {
  if (Object.prototype.hasOwnProperty.call(BUILD_PLANS, id)) return BUILD_PLANS[id as PlanId];
  return null;
}

export function compareShapes(id: string): { id: string; title: string; shapes: BuildPlan["shapes"] } | null {
  const plan = lookupPlan(id);
  if (!plan) return null;
  return { id: plan.id, title: plan.title, shapes: plan.shapes };
}

export function shapeSpoken(planId: string, choice: string): { id: "a" | "b"; label: string; spoken: string } | null {
  if (choice !== "a" && choice !== "b") return null;
  const plan = lookupPlan(planId);
  if (!plan) return null;
  return plan.shapes.find((shape) => shape.id === choice) ?? null;
}
