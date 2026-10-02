import Shell from "./components/Shell";
import { Details, Lede, Paragraph, Steps, TextLink, Title } from "./components/ui";
import { brand, firstName } from "./theme";

export type ContactReceivedProps = {
  name?: string;
  preferred: "email" | "call";
  phone?: string;
  need: string;
};

export const subject = "We've got your message — Spectrum Web Co";

export default function ContactReceived({ name, preferred, phone, need }: ContactReceivedProps) {
  const first = firstName(name);
  const byCall = preferred === "call";
  const replyLine = byCall
    ? phone
      ? `Ove will give you a call on ${phone}, usually within one business day (Sydney time).`
      : "Ove will give you a call on the number you shared, usually within one business day (Sydney time)."
    : "Ove will reply to this email address, usually within one business day (Sydney time).";

  return (
    <Shell preview={`Thanks for getting in touch. ${replyLine}`} eyebrow="01 — Message received">
      <Title>{first ? `Thanks, ${first}. We've got your message.` : "Thanks. We've got your message."}</Title>
      <Lede>Your enquiry has landed with Ove, and he reads every one himself.</Lede>
      <Paragraph>{replyLine}</Paragraph>
      <Details
        rows={[
          { label: "You need", value: need },
          { label: "Reply by", value: byCall ? "Phone call" : "Email" },
          ...(byCall && phone ? [{ label: "Phone", value: phone }] : []),
        ]}
      />
      <Steps
        items={[
          {
            title: "We read it properly",
            body: "We look at what you've shared so the reply is specific to what you're building, not a template.",
          },
          {
            title: byCall ? "We call you" : "We reply",
            body: byCall
              ? "Expect a short, practical call to understand the problem and what a good outcome looks like."
              : "Expect a direct reply with next steps, questions, or a time to talk it through.",
          },
          {
            title: "We map the outcome",
            body: "If we're a good fit, we'll shape the work into a monthly service tied to a clear result.",
          },
        ]}
      />
      <Paragraph>
        Anything to add in the meantime? Just reply to this email. While you wait, see what we&apos;ve been shipping on{" "}
        <TextLink href={brand.links.blog}>the blog</TextLink>.
      </Paragraph>
    </Shell>
  );
}
