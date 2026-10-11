import { AGENT } from "../convex/lib/site";
import Shell from "./components/Shell";
import MeetingAgenda from "./components/MeetingAgenda";
import {
  Actions,
  Details,
  FallbackUrl,
  Lede,
  Panel,
  PanelText,
  Paragraph,
  PrimaryButton,
  TextLink,
  Title,
} from "./components/ui";
import { firstName } from "./theme";

export type MeetingConfirmedProps = {
  name: string;
  when: string;
  timezone: string;
  roomUrl?: string;
  mode: "now" | "scheduled";
  topic: string;
  cardUrl?: string;
};

export const subject = ({ mode, when }: Pick<MeetingConfirmedProps, "mode" | "when">) =>
  mode === "now"
    ? "Your intro call with Spectrum Web Co is starting now"
    : `Confirmed: your intro call with Spectrum Web Co, ${when}`;

export default function MeetingConfirmed({ name, when, timezone, roomUrl, mode, topic, cardUrl }: MeetingConfirmedProps) {
  const first = firstName(name) ?? name;
  const live = mode === "now";
  const open = live && Boolean(roomUrl);

  return (
    <Shell
      preview={
        open
          ? "The room is open. Join the video room whenever you're ready."
          : live
            ? "Your call room is being set up. Your video room link follows in a few minutes."
            : roomUrl
              ? `You're booked in for ${when} (${timezone}). Here's your video room link.`
              : `You're booked in for ${when} (${timezone}). Your room link follows shortly.`
      }
      eyebrow={live ? "Live — Intro call" : "Booked — Intro call"}
    >
      <Title>{open ? `The room is open, ${first}.` : live ? `Your call is being set up, ${first}.` : `You're booked in, ${first}.`}</Title>
      <Lede>
        {open
          ? "Your intro call is ready. Join the video room whenever you're set."
          : live
            ? "We're setting up your video room now. The link follows by email in a few minutes."
            : "Your intro call with Spectrum Web Co is confirmed. The details are below."}
      </Lede>
      <Details
        rows={[
          { label: "When", value: live ? `Now — ${when} (${timezone})` : `${when} (${timezone})` },
          { label: "Where", value: roomUrl ? "Video room (link below)" : "Video room (link to follow)" },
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
          She keeps notes between calls booked with the same email address.
          She may look up your business on the web to prepare.
          She can email you a chapter deck during the call.
          Video is not recorded; the transcript goes to Ove at Spectrum Web Co, who follows up with you personally.
        </PanelText>
        <MeetingAgenda />
      </Panel>
      {roomUrl ? (
        <>
          <Actions>
            <PrimaryButton href={roomUrl}>Join the video room</PrimaryButton>
          </Actions>
          <FallbackUrl href={roomUrl} />
        </>
      ) : live ? (
        <Paragraph>
          Your video room link is still being created. We&apos;ll email it to you in a few minutes, and {AGENT} joins as
          soon as the room is ready.
        </Paragraph>
      ) : (
        <Paragraph>
          Your video room link is still being created. We&apos;ll email it to you as soon as it&apos;s ready, well ahead
          of the call. A calendar file for the time is attached so it&apos;s already in your diary.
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
    </Shell>
  );
}
