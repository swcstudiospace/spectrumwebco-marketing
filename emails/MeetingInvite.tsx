import { AGENT } from "../convex/lib/site";
import Shell from "./components/Shell";
import MeetingAgenda from "./components/MeetingAgenda";
import { Actions, Details, FallbackUrl, Lede, Panel, PanelText, Paragraph, PrimaryButton, SmallPrint, Title } from "./components/ui";
import { firstName } from "./theme";

export type MeetingInviteProps = {
  name: string;
  meetingUrl: string;
  startsAt?: string;
};

export const subject = ({ startsAt }: Pick<MeetingInviteProps, "startsAt">) =>
  startsAt
    ? `You're invited: 30 minutes with Ming, ${startsAt}`
    : "You're invited: 30 minutes with Ming";

export default function MeetingInvite({ name, meetingUrl, startsAt }: MeetingInviteProps) {
  const first = firstName(name) ?? name;

  return (
    <Shell
      preview={
        startsAt
          ? `Ove has booked you 30 minutes with Ming on ${startsAt}. Here's your video room link.`
          : "Ove has booked you 30 minutes with Ming in our interactive video room. Here's your link."
      }
      eyebrow="Invitation — Intro call"
    >
      <Title>You&apos;re invited, {first}.</Title>
      <Lede>
        Ove has set up a 30-minute call for you with {AGENT}, our SI host, in the interactive video room on this site.
        Your link is below.
      </Lede>
      <Details
        rows={[
          ...(startsAt ? [{ label: "When", value: startsAt }] : []),
          { label: "Where", value: "Interactive video room (link below)" },
          { label: "Host", value: `${AGENT}, our SI host` },
        ]}
      />
      <Panel label="What to expect">
        <PanelText>
          It&apos;s 30 minutes with {AGENT} in the interactive video room on this site — a live video conversation, not
          a slide deck. Join from any device: phone, tablet or laptop. No download, no account.
          {AGENT} will ask about what you&apos;re building and what a good outcome looks like. She keeps notes between
          calls you join from the link in your email, and she may look up your business on the web to prepare. Ove reads
          the transcript afterwards and follows up with you personally.
        </PanelText>
        <MeetingAgenda />
      </Panel>
      <Actions>
        <PrimaryButton href={meetingUrl}>Join the meeting</PrimaryButton>
      </Actions>
      <FallbackUrl href={meetingUrl} />
      <Paragraph>
        If {AGENT} sketches anything during the call, it&apos;s a draft — not a quote or a commitment. Ove confirms
        anything we might build in writing.
      </Paragraph>
      <Paragraph>
        Need a different time? Just reply to this email and we&apos;ll reschedule. Rather speak with a person first? Say
        so in your reply and Ove will be in touch.
      </Paragraph>
      <SmallPrint>
        Didn&apos;t book this call? Ignore this email and don&apos;t join it.
      </SmallPrint>
    </Shell>
  );
}
