import Shell from "./components/Shell";
import { Actions, FallbackUrl, Lede, Paragraph, PrimaryButton, SmallPrint, Title } from "./components/ui";

export type NewsletterConfirmProps = {
  confirmUrl: string;
};

export const subject = "Confirm your Spectrum Web Co newsletter subscription";

export default function NewsletterConfirm({ confirmUrl }: NewsletterConfirmProps) {
  return (
    <Shell preview="One click to confirm and you're on the list." eyebrow="01 — Newsletter">
      <Title>Confirm your subscription</Title>
      <Lede>One click and you&apos;re on the list.</Lede>
      <Paragraph>
        We send SI (Super Intelligence) updates, trends and shipping notes from the collective, roughly once a month. Confirm below so we
        know it was really you who signed up.
      </Paragraph>
      <Actions>
        <PrimaryButton href={confirmUrl}>Confirm subscription</PrimaryButton>
      </Actions>
      <FallbackUrl href={confirmUrl} />
      <SmallPrint>
        Didn&apos;t sign up? You can safely ignore this email. You won&apos;t be subscribed unless you confirm.
      </SmallPrint>
    </Shell>
  );
}
