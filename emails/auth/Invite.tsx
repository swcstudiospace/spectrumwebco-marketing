import Shell from "../components/Shell";
import { Actions, FallbackUrl, Lede, Paragraph, PrimaryButton, SmallPrint, Title } from "../components/ui";

export type InviteProps = {
  confirmationUrl: string;
};

export const subject = "You're invited to Spectrum Web Co";

export default function Invite({ confirmationUrl }: InviteProps) {
  return (
    <Shell
      preview="You've been invited to join Spectrum Web Co. Accept to activate your membership."
      eyebrow="Members — Invitation"
    >
      <Title>You&apos;re invited</Title>
      <Lede>You&apos;ve been invited to join Spectrum Web Co, our Software Engineering Collective in Sydney.</Lede>
      <Paragraph>
        Accept below to activate your membership. It unlocks the members-only guides and lets you request access to our
        private repositories. No password needed.
      </Paragraph>
      <Actions>
        <PrimaryButton href={confirmationUrl}>Accept invitation</PrimaryButton>
      </Actions>
      <FallbackUrl href={confirmationUrl} />
      <SmallPrint>
        This invitation can only be used once. Not expecting it? You can safely ignore this email. Nothing happens
        unless you accept.
      </SmallPrint>
    </Shell>
  );
}
