import { createHash } from "node:crypto";
import { site } from "@/lib/content";

export const tavusReady = () => Boolean(process.env.TAVUS_API_KEY && process.env.TAVUS_PAL_ID);

export function webhookKey() {
  return createHash("sha256").update(`${process.env.SITE_SERVER_SECRET ?? ""}:tavus`).digest("hex").slice(0, 40);
}

type Visit = {
  meetingUrl: string;
  name: string;
  company?: string;
  topic: string;
  notes?: string;
  callbackUrl: string;
};

export async function joinMeeting(visit: Visit) {
  const first = visit.name.split(/\s+/)[0] || visit.name;
  const context = [
    `You are the AI host for a 30-minute intro call with ${site.brand}, a Software Engineering Collective based in Sydney, Australia that designs, builds and launches AI and Web3 software and sells the work as monthly services (Ship a Product, Recruiting & Talent Placement, and Social Narratives, which is coming soon).`,
    `You are speaking with ${visit.name}${visit.company ? ` from ${visit.company}` : ""}. They want to talk about: ${visit.topic}.`,
    visit.notes ? `Notes they left when booking: ${visit.notes}` : "",
    "Your goal is to understand what they are building or who they need to hire, who the users are, what exists today, what a good outcome in the next month looks like, and any deadlines. Ask one question at a time and keep it warm and concise.",
    `Never quote prices, timelines or commitments, and never agree to a scope. Explain that ${site.founder.name}, ${site.founder.role}, reads the transcript and follows up personally in writing, usually within one business day, Sydney time.`,
    "If asked, confirm that you are an AI video agent and that the call is transcribed for the team but video is not recorded.",
  ]
    .filter(Boolean)
    .join("\n\n");

  const res = await fetch("https://tavusapi.com/v2/conversations", {
    method: "POST",
    headers: { "x-api-key": process.env.TAVUS_API_KEY ?? "", "Content-Type": "application/json" },
    body: JSON.stringify({
      pal_id: process.env.TAVUS_PAL_ID,
      ...(process.env.TAVUS_FACE_ID ? { face_id: process.env.TAVUS_FACE_ID } : {}),
      meeting_url: visit.meetingUrl,
      conversation_name: `Intro call — ${visit.name}`.slice(0, 120),
      conversational_context: context,
      custom_greeting: `Hi ${first}, I’m the AI host for ${site.brand}. Thanks for booking an intro call — this conversation is transcribed so ${site.founder.name.split(" ")[0]} can follow up personally. What are you working on?`,
      callback_url: visit.callbackUrl,
      properties: { max_call_duration: 1800, participant_left_timeout: 60, participant_absent_timeout: 600, enable_recording: false },
    }),
  });
  if (!res.ok) throw new Error(`tavus_${res.status}`);
  const data = (await res.json()) as { conversation_id: string; conversation_url?: string };
  return { id: data.conversation_id };
}
