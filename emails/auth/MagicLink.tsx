import Shell from "../components/Shell";
import { Actions, Code, FallbackUrl, Lede, Paragraph, PrimaryButton, SmallPrint, Title } from "../components/ui";

export type MagicLinkProps = {
  confirmationUrl: string;
  token: string;
};

export const subject = "Your Spectrum Web Co sign-in link";

export default function MagicLink({ confirmationUrl, token }: MagicLinkProps) {
  return (
    <Shell preview="Your secure sign-in link and one-time code for Spectrum Web Co." eyebrow="Sign in — Magic link">
      <Title>Sign in to Spectrum Web&nbsp;Co</Title>
      <Lede>Tap the button below to sign in. No password needed.</Lede>
      <Actions>
        <PrimaryButton href={confirmationUrl}>Sign in</PrimaryButton>
      </Actions>
      <Paragraph>Signing in on a different device? Enter this one-time code instead.</Paragraph>
      <Code>{token}</Code>
      <FallbackUrl href={confirmationUrl} />
      <SmallPrint>
        This link and code expire shortly and can only be used once. If you didn&apos;t ask to sign in, you can safely
        ignore this email. Your account stays as it is.
      </SmallPrint>
    </Shell>
  );
}
