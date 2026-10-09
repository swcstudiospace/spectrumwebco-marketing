import { AGENT } from "../convex/lib/site";
import Shell from "./components/Shell";
import {
  Actions,
  Details,
  MultiLine,
  Panel,
  PanelText,
  Paragraph,
  PrimaryButton,
  TextLink,
  Title,
} from "./components/ui";
import { firstName } from "./theme";

export type MeetingNotificationProps = {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  topic: string;
  notes?: string;
  when: string;
  roomUrl?: string;
  mode: "now" | "scheduled";
  issue?: string;
};

export const subject = ({ name, when, mode, issue }: Pick<MeetingNotificationProps, "name" | "when" | "mode" | "issue">) =>
  issue
    ? `Action needed: ${AGENT} could not join ${name}'s intro call`
    : mode === "now" ? `Live now: ${name} is joining an intro call` : `Intro call booked: ${name}, ${when}`;

export default function MeetingNotification({
  name,
  email,
  phone,
  company,
  topic,
  notes,
  when,
  roomUrl,
  mode,
  issue,
}: MeetingNotificationProps) {
  const first = firstName(name) ?? name;
  const live = mode === "now";
  const replyHref = `mailto:${email}?subject=${encodeURIComponent("Your intro call with Spectrum Web Co")}`;
  const phoneHref = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : undefined;

  return (
    <Shell
      preview={`${name}${company ? ` (${company})` : ""} · ${topic} · ${live ? "joining now" : when}`}
      eyebrow="Inbound — Intro call"
    >
      <Title>{live ? `${first} is joining an intro call now` : `${first} booked an intro call`}</Title>
      <Paragraph>
        {AGENT}, our SI host, joins the video room on her own and runs the call. You&apos;ll get a structured recap
        and the full transcript once it wraps up.
      </Paragraph>
      {issue ? (
        <Panel label="Needs attention">
          <PanelText>
            {AGENT} did not get into this call automatically: {issue}. Join the room yourself or reply to {first} to
            rebook.
          </PanelText>
        </Panel>
      ) : null}
      <Details
        rows={[
          { label: "Name", value: name },
          { label: "Email", value: <TextLink href={`mailto:${email}`}>{email}</TextLink> },
          ...(phone && phoneHref ? [{ label: "Phone", value: <TextLink href={phoneHref}>{phone}</TextLink> }] : []),
          ...(company ? [{ label: "Company", value: company }] : []),
          { label: "Topic", value: topic },
          { label: "When", value: live ? `Now — ${when}` : when },
          { label: "Mode", value: live ? "Right now" : "Scheduled" },
          ...(roomUrl
            ? [{ label: "Room", value: <TextLink href={roomUrl}>{roomUrl.replace(/^https?:\/\//, "")}</TextLink> }]
            : []),
        ]}
      />
      {notes?.trim() ? (
        <Panel label="Their notes">
          <PanelText>
            <MultiLine text={notes.trim()} />
          </PanelText>
        </Panel>
      ) : null}
      {roomUrl ? (
        <Actions secondary={<TextLink href={replyHref}>Email {first}</TextLink>}>
          <PrimaryButton href={roomUrl}>Open video room</PrimaryButton>
        </Actions>
      ) : (
        <Actions>
          <PrimaryButton href={replyHref}>Email {first}</PrimaryButton>
        </Actions>
      )}
    </Shell>
  );
}
