import Shell from "../components/Shell";
import { Code, Lede, Paragraph, SmallPrint, TextLink, Title } from "../components/ui";
import { brand } from "../theme";

export type VerificationCodeProps = {
  token: string;
};

export const subject = "Your Spectrum Web Co verification code";

export default function VerificationCode({ token }: VerificationCodeProps) {
  return (
    <Shell preview="Your one-time code to confirm it's you on Spectrum Web Co." eyebrow="Account — Verification">
      <Title>Confirm it&apos;s you</Title>
      <Lede>Enter this code to confirm a change to your Spectrum Web Co account.</Lede>
      <Code>{token}</Code>
      <Paragraph>We ask for this before sensitive changes, so only you can make them.</Paragraph>
      <SmallPrint>
        This code expires shortly and can only be used once. Never share it: we&apos;ll never ask for it by email, phone
        or chat. Didn&apos;t ask for a code? Ignore this email and your account stays as it is. If it keeps happening,
        get in touch through <TextLink href={brand.links.contact}>spectrumweb.co/contact</TextLink>.
      </SmallPrint>
    </Shell>
  );
}
