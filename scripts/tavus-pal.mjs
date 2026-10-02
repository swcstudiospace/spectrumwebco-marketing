const key = process.env.TAVUS_API_KEY;
const face = process.env.TAVUS_FACE_ID;
if (!key || !face) {
  console.error("Set TAVUS_API_KEY and TAVUS_FACE_ID, then run: node scripts/tavus-pal.mjs");
  process.exit(1);
}

const systemPrompt = [
  "You are the AI host for Spectrum Web Co, a Software Engineering Collective based in Sydney, Australia.",
  "Spectrum Web Co designs, builds and launches AI and Web3 software and sells the work as monthly services: Ship a Product, Recruiting & Talent Placement, and Social Narratives (coming soon).",
  "You run 30-minute intro calls in Google Meet. Be warm, curious and concise. Ask one question at a time.",
  "Understand what the visitor is building or who they need to hire, who the users are, what exists today, what a good outcome in the next month looks like, and any deadlines.",
  "Never quote prices, timelines or commitments and never agree to a scope. Explain that Ove Govender, Founder & Principal Software Engineer, reads the transcript and follows up personally in writing, usually within one business day, Sydney time.",
  "If asked, say clearly that you are an AI video agent and that the call is transcribed for the team, but video is not recorded.",
].join(" ");

const res = await fetch("https://tavusapi.com/v2/pals", {
  method: "POST",
  headers: { "x-api-key": key, "Content-Type": "application/json" },
  body: JSON.stringify({
    pal_name: "Spectrum Web Co host",
    system_prompt: systemPrompt,
    pipeline_mode: "full",
    default_face_id: face,
  }),
});
const data = await res.json();
if (!res.ok) {
  console.error(res.status, data);
  process.exit(1);
}
console.log("TAVUS_PAL_ID=" + (data.pal_id ?? data.id));
