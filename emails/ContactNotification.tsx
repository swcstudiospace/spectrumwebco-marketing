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

export type ContactNotificationProps = {
  name?: string;
  email: string;
  phone?: string;
  preferred: "email" | "call";
  need: string;
  message: string;
};

export const subject = ({ name, email, need }: Pick<ContactNotificationProps, "name" | "email" | "need">) =>
  `New enquiry: ${need} — ${name?.trim() || email}`;

export default function ContactNotification({
  name,
  email,
  phone,
  preferred,
  need,
  message,
}: ContactNotificationProps) {
  const who = name?.trim() || email;
  const first = firstName(name) ?? "them";
  const byCall = preferred === "call" && Boolean(phone);
  const replyHref = `mailto:${email}?subject=${encodeURIComponent("Re: your enquiry to Spectrum Web Co")}`;
  const phoneHref = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : undefined;
  const preference =
    preferred === "call" ? (phone ? `Call on ${phone}` : "Call (no number given — reply by email)") : "Reply by email";

  return (
    <Shell
      preview={`${who} · ${need} · prefers ${preferred === "call" ? "a call" : "email"}`}
      eyebrow="Inbound — Contact form"
    >
      <Title>New enquiry from {who}</Title>
      <Paragraph>
        Someone just used the contact form. They&apos;ve been told to expect a response within one business day (Sydney
        time).
      </Paragraph>
      <Details
        rows={[
          ...(name?.trim() ? [{ label: "Name", value: name.trim() }] : []),
          { label: "Email", value: <TextLink href={`mailto:${email}`}>{email}</TextLink> },
          ...(phone && phoneHref ? [{ label: "Phone", value: <TextLink href={phoneHref}>{phone}</TextLink> }] : []),
          { label: "Prefers", value: preference },
          { label: "Needs", value: need },
        ]}
      />
      <Panel label="Message">
        <PanelText>
          <MultiLine text={message} />
        </PanelText>
      </Panel>
      {byCall && phoneHref ? (
        <Actions secondary={<TextLink href={replyHref}>Or reply by email</TextLink>}>
          <PrimaryButton href={phoneHref}>Call {first}</PrimaryButton>
        </Actions>
      ) : (
        <Actions>
          <PrimaryButton href={replyHref}>Reply to {first}</PrimaryButton>
        </Actions>
      )}
    </Shell>
  );
}
