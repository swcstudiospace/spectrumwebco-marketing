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
  meetUrl?: string;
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
  meetUrl,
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
        {AGENT}, our AI host, joins the Google Meet on her own and runs the call. You&apos;ll get a structured recap
        and the full transcript once it wraps up.
      </Paragraph>
      {issue ? (
        <Panel label="Needs attention">
          <PanelText>
            {AGENT} did not get into this call automatically: {issue}. Join the Meet yourself or reply to {first} to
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
          ...(meetUrl
            ? [{ label: "Meet", value: <TextLink href={meetUrl}>{meetUrl.replace(/^https?:\/\//, "")}</TextLink> }]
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
      {meetUrl ? (
        <Actions secondary={<TextLink href={replyHref}>Email {first}</TextLink>}>
          <PrimaryButton href={meetUrl}>Open Google Meet</PrimaryButton>
        </Actions>
      ) : (
        <Actions>
          <PrimaryButton href={replyHref}>Email {first}</PrimaryButton>
        </Actions>
      )}
    </Shell>
  );
}
