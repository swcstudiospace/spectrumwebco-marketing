import Shell from "../components/Shell";
import { Actions, FallbackUrl, Lede, Paragraph, PrimaryButton, SmallPrint, Title } from "../components/ui";

export type ConfirmSignupProps = {
  confirmationUrl: string;
};

export const subject = "Confirm your email for Spectrum Web Co";

export default function ConfirmSignup({ confirmationUrl }: ConfirmSignupProps) {
  return (
    <Shell preview="One click to confirm your email and activate your membership." eyebrow="01 — Confirm email">
      <Title>Confirm your email</Title>
      <Lede>Welcome to Spectrum Web Co. One click and your membership is ready.</Lede>
      <Paragraph>
        Confirm your email address to unlock the members-only guides and request access to our private repositories.
      </Paragraph>
      <Actions>
        <PrimaryButton href={confirmationUrl}>Confirm email</PrimaryButton>
      </Actions>
      <FallbackUrl href={confirmationUrl} />
      <SmallPrint>
        Didn&apos;t create an account? You can safely ignore this email. Nothing happens unless you confirm.
      </SmallPrint>
    </Shell>
  );
}
