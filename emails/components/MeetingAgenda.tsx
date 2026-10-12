import { AGENT } from "../../convex/lib/site";
import { PanelText, Steps } from "./ui";

// One branded 30-minute agenda shared by the invitation (MeetingInvite) and
// the confirmation (MeetingConfirmed) templates. Both render this block inside
// their call-details Panel so the two emails can never drift apart.
export default function MeetingAgenda() {
  return (
    <>
      <Steps
        items={[
          {
            title: "What you're building",
            body: `Tell ${AGENT} what you're building and what a good outcome looks like.`,
          },
          {
            title: "First slice, sketched live",
            body: `She drafts a candidate architecture and sketches the first slice with you on the call.`,
          },
          {
            title: "Written next steps",
            body: `Ove confirms anything we might build next in writing after the call.`,
          },
        ]}
      />
      <PanelText>Your link works anywhere: join from your phone, tablet or laptop — no download, no account.</PanelText>
    </>
  );
}
