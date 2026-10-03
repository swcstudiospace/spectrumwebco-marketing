import Shell from "../components/Shell";
import { Actions, FallbackUrl, Lede, PrimaryButton, SmallPrint, Title } from "../components/ui";

export type PasswordResetProps = {
  actionLink: string;
};

export const subject = "Get back into your Spectrum Web Co account";

export default function PasswordReset({ actionLink }: PasswordResetProps) {
  return (
    <Shell preview="Tap the button below to get back into your Spectrum Web Co account." eyebrow="Sign in — Recovery">
      <Title>Trouble signing in?</Title>
      <Lede>Tap the button below to get back into your Spectrum Web Co account. No password needed.</Lede>
      <Actions>
        <PrimaryButton href={actionLink}>Recover my account</PrimaryButton>
      </Actions>
      <FallbackUrl href={actionLink} />
      <SmallPrint>
        This link expires shortly and can only be used once. If you didn&apos;t ask for it, you can safely ignore this
        email. Your account stays as it is.
      </SmallPrint>
    </Shell>
  );
}
