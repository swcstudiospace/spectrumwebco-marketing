import Shell from "../components/Shell";
import { Actions, Details, FallbackUrl, Lede, PrimaryButton, SmallPrint, TextLink, Title } from "../components/ui";
import { brand } from "../theme";

export type ChangeEmailProps = {
  confirmationUrl: string;
  email: string;
  newEmail: string;
};

export const subject = "Confirm your new email for Spectrum Web Co";

export default function ChangeEmail({ confirmationUrl, email, newEmail }: ChangeEmailProps) {
  return (
    <Shell
      preview="Confirm the change to the email address on your Spectrum Web Co account."
      eyebrow="Account — Email change"
    >
      <Title>Confirm your new email</Title>
      <Lede>
        You asked to change the email on your Spectrum Web Co account to {newEmail}. Confirm below to make the switch.
      </Lede>
      <Details
        rows={[
          { label: "Current", value: email },
          { label: "New", value: newEmail },
        ]}
      />
      <Actions>
        <PrimaryButton href={confirmationUrl}>Confirm email change</PrimaryButton>
      </Actions>
      <FallbackUrl href={confirmationUrl} />
      <SmallPrint>
        Didn&apos;t request this? Ignore this email and your account keeps its current address. If it keeps happening,
        get in touch through <TextLink href={brand.links.contact}>spectrumweb.co/contact</TextLink>.
      </SmallPrint>
    </Shell>
  );
}
