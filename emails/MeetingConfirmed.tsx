import { AGENT } from "../convex/lib/site";
import Shell from "./components/Shell";
import MeetingAgenda from "./components/MeetingAgenda";
import {
  Details,
  Lede,
  Panel,
  PanelText,
  Paragraph,
  SmallPrint,
  TextLink,
  Title,
} from "./components/ui";
import { firstName } from "./theme";

export type MeetingConfirmedProps = {
  name: string;
  when: string;
  timezone: string;
  mode: "now" | "scheduled";
  topic: string;
  cardUrl?: string;
};

export const subject = ({ mode, when }: Pick<MeetingConfirmedProps, "mode" | "when">) =>
  mode === "now"
    ? "Your intro call with Spectrum Web Co is starting now"
    : `Confirmed: your intro call with Spectrum Web Co, ${when}`;

export default function MeetingConfirmed({ name, when, timezone, mode, topic, cardUrl }: MeetingConfirmedProps) {
  const first = firstName(name) ?? name;
  const live = mode === "now";

  return (
    <Shell
      preview={
        live
          ? "Your call is starting now. Reply if you need a hand joining."
          : `You're booked in for ${when} (${timezone}). Details below.`
      }
      eyebrow={live ? "Live — Intro call" : "Booked — Intro call"}
    >
      <Title>{live ? `Your call is starting now, ${first}.` : `You're booked in, ${first}.`}</Title>
      <Lede>
        {live
          ? "Your intro call is starting now. If you need a hand joining, just reply to this email."
          : "Your intro call with Spectrum Web Co is confirmed. The details are below."}
      </Lede>
      <Details
        rows={[
          { label: "When", value: live ? `Now — ${when} (${timezone})` : `${when} (${timezone})` },
          { label: "Where", value: "Video room on this site" },
          { label: "Topic", value: topic },
          { label: "Host", value: `${AGENT}, our SI host` },
          ...(cardUrl ? [{ label: "Draft notes", value: "Open during the call" }] : []),
        ]}
      />
      <Panel label="How the call works">
        <PanelText>
          Your intro call is hosted by {AGENT}, our SI video host (powered by Tavus), in the embedded video room on this site. {AGENT} joins the room on her own and will ask about what
          you&apos;re building and what a good outcome looks like.
          {AGENT} can see your shared screen when you share it.
          She keeps notes between calls you join from the link in your email.
          She may look up your business on the web to prepare.
          She can email you a chapter deck during the call.
          Video is not recorded; the transcript goes to Ove at Spectrum Web Co, who follows up with you personally.
        </PanelText>
        <MeetingAgenda />
      </Panel>
      {live ? (
        <Paragraph>
          Your call is starting now. If you need a hand joining, just reply to this email and we&apos;ll get you in.
        </Paragraph>
      ) : (
        <Paragraph>
          Your time is booked. If you need a hand joining on the day, just reply to this email. A calendar file for
          the time is attached so it&apos;s already in your diary.
        </Paragraph>
      )}
      {cardUrl ? (
        <Paragraph>
          Draft notes appear on this page during the call. They are a draft, not a quote or a commitment. Ove confirms
          anything we might build in writing. <TextLink href={cardUrl}>Open draft notes</TextLink>
        </Paragraph>
      ) : null}
      <Paragraph>
        {live ? "Can't make it right now?" : "Need a different time?"} Just reply to this email and we&apos;ll
        reschedule. Rather speak with a person first? Say so in your reply and Ove will be in touch.
      </Paragraph>
      <SmallPrint>
        Didn&apos;t book this call? Ignore this email and don&apos;t join it.
      </SmallPrint>
    </Shell>
  );
}
