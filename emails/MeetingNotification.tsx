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
};

export const subject = ({ name, when, mode }: Pick<MeetingNotificationProps, "name" | "when" | "mode">) =>
  mode === "now" ? `Live now: ${name} is joining an intro call` : `Intro call booked: ${name}, ${when}`;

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
        The AI host will run the call in Google Meet. You&apos;ll get the transcript as a recap once it wraps up.
      </Paragraph>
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
