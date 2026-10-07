import { subject as changeEmailSubject, type ChangeEmailProps } from "@/emails/auth/ChangeEmail";
import { subject as confirmSignupSubject, type ConfirmSignupProps } from "@/emails/auth/ConfirmSignup";
import { subject as inviteSubject, type InviteProps } from "@/emails/auth/Invite";
import { subject as magicLinkSubject, type MagicLinkProps } from "@/emails/auth/MagicLink";
import { subject as passwordResetSubject, type PasswordResetProps } from "@/emails/auth/PasswordReset";
import {
  subject as securityNoticeSubject,
  type SecurityNoticeKind,
  type SecurityNoticeProps,
} from "@/emails/auth/SecurityNotice";
import { subject as verificationCodeSubject, type VerificationCodeProps } from "@/emails/auth/VerificationCode";
import { safeNext } from "@/lib/http";

export type HookUser = {
  id?: string;
  email?: string;
  new_email?: string;
  phone?: string;
};

export type HookEmailData = {
  token?: string;
  token_hash?: string;
  redirect_to?: string;
  email_action_type?: string;
  site_url?: string;
  token_new?: string;
  token_hash_new?: string;
  old_email?: string;
  old_phone?: string;
  provider?: string;
  factor_type?: string;
};

export type SendEmailHookPayload = { user?: HookUser | null; email_data?: HookEmailData | null };

type Mail<T extends string, P> = { template: T; to: string; subject: string; props: P };

export type AuthEmail =
  | Mail<"ConfirmSignup", ConfirmSignupProps>
  | Mail<"Invite", InviteProps>
  | Mail<"MagicLink", MagicLinkProps>
  | Mail<"PasswordReset", PasswordResetProps>
  | Mail<"ChangeEmail", ChangeEmailProps>
  | Mail<"VerificationCode", VerificationCodeProps>
  | Mail<"SecurityNotice", SecurityNoticeProps>;

export type AuthLinkConfig = { appUrl: string; supabaseUrl: string };

export class AuthEmailError extends Error {}

type LinkType = "signup" | "invite" | "magiclink" | "recovery" | "email_change" | "email";

const NOTICES: Record<string, SecurityNoticeKind> = {
  password_changed_notification: "password_changed",
  email_changed_notification: "email_changed",
  phone_changed_notification: "phone_changed",
  identity_linked_notification: "identity_linked",
  identity_unlinked_notification: "identity_unlinked",
  mfa_factor_enrolled_notification: "mfa_factor_enrolled",
  mfa_factor_unenrolled_notification: "mfa_factor_unenrolled",
};

const PROVIDERS: Record<string, string> = {
  google: "Google",
  x: "X",
  twitter: "X",
  email: "Email",
  phone: "Phone",
  web3: "Web3 wallet",
  github: "GitHub",
  apple: "Apple",
  linkedin_oidc: "LinkedIn",
};

const FACTORS: Record<string, string> = {
  totp: "Authenticator app",
  phone: "Text message code",
  webauthn: "Passkey or security key",
};

export const authEmailActionTypes = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
  "reauthentication",
  ...Object.keys(NOTICES),
];

const clean = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : undefined);

function need(value: string | undefined, what: string) {
  if (!value) throw new AuthEmailError(`Missing ${what}`);
  return value;
}

function label(map: Record<string, string>, value: string | undefined) {
  if (!value) return undefined;
  return map[value.toLowerCase()] ?? value.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

const phoneLabel = (value: string | undefined) => (value ? `+${value.replace(/^\+/, "")}` : undefined);

function httpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url : null;
  } catch {
    return null;
  }
}

export function nextFromRedirect(redirectTo: string | undefined) {
  const url = redirectTo ? httpUrl(redirectTo) : null;
  if (!url) return safeNext(null);
  if (url.pathname === "/auth/callback" || url.pathname === "/auth/confirm")
    return safeNext(url.searchParams.get("next"));
  if (url.pathname === "/" && !url.search) return safeNext(null);
  return safeNext(`${url.pathname}${url.search}`);
}

export function authActionLink(data: HookEmailData, type: LinkType, tokenHash: string, config: AuthLinkConfig) {
  const app = new URL(config.appUrl).origin;
  const redirectTo = clean(data.redirect_to);
  if (!redirectTo || httpUrl(redirectTo)?.origin === app) {
    const params = new URLSearchParams({ token_hash: tokenHash, type, next: nextFromRedirect(redirectTo) });
    return `${app}/auth/confirm?${params}`;
  }
  const supabase = clean(config.supabaseUrl);
  const base = supabase ? `${supabase.replace(/\/+$/, "")}/auth/v1` : clean(data.site_url)?.replace(/\/+$/, "");
  const params = new URLSearchParams({ token: tokenHash, type, redirect_to: redirectTo });
  return `${need(base, "Supabase URL")}/verify?${params}`;
}

function emailChange(user: HookUser, data: HookEmailData, config: AuthLinkConfig): AuthEmail[] {
  const current = clean(user.email);
  const next = need(clean(user.new_email), "user.new_email");
  const mail = (to: string, tokenHash: string | undefined): AuthEmail => ({
    template: "ChangeEmail",
    to,
    subject: changeEmailSubject,
    props: {
      confirmationUrl: authActionLink(data, "email_change", need(tokenHash, "token_hash"), config),
      email: current ?? "",
      newEmail: next,
    },
  });
  if (clean(data.token_hash_new)) {
    return [mail(need(current, "user.email"), clean(data.token_hash_new)), mail(next, clean(data.token_hash))];
  }
  return [mail(next, clean(data.token_hash))];
}

function notice(kind: SecurityNoticeKind, user: HookUser, data: HookEmailData): AuthEmail {
  const email = clean(user.email);
  const oldEmail = clean(data.old_email);
  return {
    template: "SecurityNotice",
    to: need(kind === "email_changed" ? (oldEmail ?? email) : email, "user.email"),
    subject: securityNoticeSubject({ kind }),
    props: {
      kind,
      email,
      oldEmail,
      phone: phoneLabel(clean(user.phone)),
      oldPhone: phoneLabel(clean(data.old_phone)),
      provider: label(PROVIDERS, clean(data.provider)),
      factorType: label(FACTORS, clean(data.factor_type)),
    },
  };
}

export function planAuthEmails(payload: SendEmailHookPayload, config: AuthLinkConfig): AuthEmail[] {
  const user = payload.user ?? {};
  const data = payload.email_data ?? {};
  const type = clean(data.email_action_type) ?? "";
  const to = () => need(clean(user.email), "user.email");
  const link = (linkType: LinkType) =>
    authActionLink(data, linkType, need(clean(data.token_hash), "token_hash"), config);

  switch (type) {
    case "signup":
      return [
        {
          template: "ConfirmSignup",
          to: to(),
          subject: confirmSignupSubject,
          props: { confirmationUrl: link("signup") },
        },
      ];
    case "invite":
      return [{ template: "Invite", to: to(), subject: inviteSubject, props: { confirmationUrl: link("invite") } }];
    case "magiclink":
    case "email":
      return [
        {
          template: "MagicLink",
          to: to(),
          subject: magicLinkSubject,
          props: { confirmationUrl: link(type), token: need(clean(data.token), "token") },
        },
      ];
    case "recovery":
      return [
        { template: "PasswordReset", to: to(), subject: passwordResetSubject, props: { actionLink: link("recovery") } },
      ];
    case "email_change":
      return emailChange(user, data, config);
    case "reauthentication":
      return [
        {
          template: "VerificationCode",
          to: to(),
          subject: verificationCodeSubject,
          props: { token: need(clean(data.token), "token") },
        },
      ];
  }

  const kind = NOTICES[type];
  if (!kind) throw new AuthEmailError(`Unsupported email_action_type: ${type.slice(0, 64) || "(empty)"}`);
  return [notice(kind, user, data)];
}
