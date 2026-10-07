import Shell from "../components/Shell";
import { Actions, Details, Lede, Panel, PanelText, PrimaryButton, SmallPrint, TextLink, Title } from "../components/ui";
import { brand } from "../theme";

export type SecurityNoticeKind =
  | "password_changed"
  | "email_changed"
  | "phone_changed"
  | "identity_linked"
  | "identity_unlinked"
  | "mfa_factor_enrolled"
  | "mfa_factor_unenrolled";

export type SecurityNoticeProps = {
  kind: SecurityNoticeKind;
  email?: string;
  oldEmail?: string;
  phone?: string;
  oldPhone?: string;
  provider?: string;
  factorType?: string;
};

type Notice = {
  subject: string;
  eyebrow: string;
  title: string;
  preview: string;
  lede: string;
  rows: (props: SecurityNoticeProps) => { label: string; value?: string }[];
};

export const securityNotices: Record<SecurityNoticeKind, Notice> = {
  password_changed: {
    subject: "Your Spectrum Web Co password was changed",
    eyebrow: "Security — Password",
    title: "Your password was changed",
    preview: "The password on your Spectrum Web Co account was just changed.",
    lede: "The password on your Spectrum Web Co account was just changed.",
    rows: (p) => [{ label: "Account", value: p.email }],
  },
  email_changed: {
    subject: "The email on your Spectrum Web Co account was changed",
    eyebrow: "Security — Email",
    title: "Your email address was changed",
    preview: "The email address on your Spectrum Web Co account was just changed.",
    lede: "The email address on your Spectrum Web Co account was just changed. We're letting your previous address know, just in case.",
    rows: (p) => [
      { label: "Previous", value: p.oldEmail },
      { label: "New", value: p.email },
    ],
  },
  phone_changed: {
    subject: "The phone number on your Spectrum Web Co account was changed",
    eyebrow: "Security — Phone",
    title: "Your phone number was changed",
    preview: "The mobile number on your Spectrum Web Co account was just changed.",
    lede: "The mobile number you use to sign in to Spectrum Web Co was just changed.",
    rows: (p) => [
      { label: "Previous", value: p.oldPhone },
      { label: "New", value: p.phone },
      { label: "Account", value: p.email },
    ],
  },
  identity_linked: {
    subject: "A sign-in method was added to your Spectrum Web Co account",
    eyebrow: "Security — Sign-in methods",
    title: "New sign-in method added",
    preview: "A new way to sign in was just connected to your Spectrum Web Co account.",
    lede: "A new way to sign in was just connected to your Spectrum Web Co account.",
    rows: (p) => [
      { label: "Method", value: p.provider },
      { label: "Account", value: p.email },
    ],
  },
  identity_unlinked: {
    subject: "A sign-in method was removed from your Spectrum Web Co account",
    eyebrow: "Security — Sign-in methods",
    title: "Sign-in method removed",
    preview: "A sign-in method was just disconnected from your Spectrum Web Co account.",
    lede: "A sign-in method was just disconnected from your Spectrum Web Co account. It can no longer be used to sign in.",
    rows: (p) => [
      { label: "Method", value: p.provider },
      { label: "Account", value: p.email },
    ],
  },
  mfa_factor_enrolled: {
    subject: "Two-step verification was added to your Spectrum Web Co account",
    eyebrow: "Security — Two-step verification",
    title: "Verification method added",
    preview: "A two-step verification method was just added to your Spectrum Web Co account.",
    lede: "A two-step verification method was just added to your Spectrum Web Co account. You'll use it as a second step when you sign in.",
    rows: (p) => [
      { label: "Method", value: p.factorType },
      { label: "Account", value: p.email },
    ],
  },
  mfa_factor_unenrolled: {
    subject: "Two-step verification was removed from your Spectrum Web Co account",
    eyebrow: "Security — Two-step verification",
    title: "Verification method removed",
    preview: "A two-step verification method was just removed from your Spectrum Web Co account.",
    lede: "A two-step verification method was just removed from your Spectrum Web Co account. It's no longer asked for when you sign in.",
    rows: (p) => [
      { label: "Method", value: p.factorType },
      { label: "Account", value: p.email },
    ],
  },
};

export const subject = ({ kind }: Pick<SecurityNoticeProps, "kind">) => securityNotices[kind].subject;

export default function SecurityNotice(props: SecurityNoticeProps) {
  const notice = securityNotices[props.kind];
  const rows = notice.rows(props).filter((row): row is { label: string; value: string } => Boolean(row.value));

  return (
    <Shell preview={notice.preview} eyebrow={notice.eyebrow}>
      <Title>{notice.title}</Title>
      <Lede>{notice.lede}</Lede>
      {rows.length > 0 ? <Details rows={rows} /> : null}
      <Panel label="Wasn't you?">
        <PanelText>
          Reply to this email or get in touch through{" "}
          <TextLink href={brand.links.contact}>spectrumweb.co/contact</TextLink> straight away, and we&apos;ll help you
          lock your account down.
        </PanelText>
      </Panel>
      <Actions>
        <PrimaryButton href={brand.links.account}>Review my account</PrimaryButton>
      </Actions>
      <SmallPrint>
        This is an automatic security notice about your Spectrum Web Co account. If you made this change, there&apos;s
        nothing else to do.
      </SmallPrint>
    </Shell>
  );
}
