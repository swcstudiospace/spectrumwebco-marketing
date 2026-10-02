import Shell from "./components/Shell";
import {
  Actions,
  Details,
  FallbackUrl,
  Lede,
  Panel,
  PanelText,
  Paragraph,
  PrimaryButton,
  Title,
} from "./components/ui";
import { firstName } from "./theme";

export type MeetingConfirmedProps = {
  name: string;
  when: string;
  timezone: string;
  meetUrl: string;
  mode: "now" | "scheduled";
  topic: string;
};

export const subject = ({ mode, when }: Pick<MeetingConfirmedProps, "mode" | "when">) =>
  mode === "now"
    ? "Your intro call with Spectrum Web Co is ready to join"
    : `Confirmed: your intro call with Spectrum Web Co, ${when}`;

export default function MeetingConfirmed({ name, when, timezone, meetUrl, mode, topic }: MeetingConfirmedProps) {
  const first = firstName(name) ?? name;
  const live = mode === "now";

  return (
    <Shell
      preview={
        live
          ? "The room is open. Join the Google Meet whenever you're ready."
          : `You're booked in for ${when} (${timezone}). Here's your Google Meet link.`
      }
      eyebrow={live ? "Live — Intro call" : "Booked — Intro call"}
    >
      <Title>{live ? `The room is open, ${first}.` : `You're booked in, ${first}.`}</Title>
      <Lede>
        {live
          ? "Your intro call is ready. Join the Google Meet whenever you're set."
          : "Your intro call with Spectrum Web Co is confirmed. The details are below."}
      </Lede>
      <Details
        rows={[
          { label: "When", value: live ? `Now — ${when} (${timezone})` : `${when} (${timezone})` },
          { label: "Where", value: "Google Meet" },
          { label: "Topic", value: topic },
          { label: "Host", value: "Our AI video agent" },
        ]}
      />
      <Panel label="How the call works">
        <PanelText>
          Your intro call is hosted by our AI video agent (powered by Tavus) in Google Meet. It&apos;ll ask about what
          you&apos;re building and what a good outcome looks like. The call is transcribed, and the notes go to Ove, who
          follows up with you personally.
        </PanelText>
      </Panel>
      <Actions>
        <PrimaryButton href={meetUrl}>Join Google Meet</PrimaryButton>
      </Actions>
      <FallbackUrl href={meetUrl} />
      <Paragraph>
        {live ? "Can't make it right now?" : "Need a different time?"} Just reply to this email and we&apos;ll
        reschedule. Rather speak with a person first? Say so in your reply and Ove will be in touch.
      </Paragraph>
    </Shell>
  );
}
