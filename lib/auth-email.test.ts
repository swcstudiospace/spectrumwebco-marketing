import { render } from "@react-email/components";
import { describe, expect, it } from "vitest";
import {
  AuthEmailError,
  authEmailActionTypes,
  planAuthEmails,
  type AuthEmail,
  type HookEmailData,
  type HookUser,
} from "./auth-email";
import { authEmailElement } from "./mailers";
import { must } from "@/lib/must";

const config = { appUrl: "https://www.spectrumweb.co" };
const CURRENT = "priya@harbourlogistics.com.au";
const NEW = "priya.raman@harbourlogistics.com.au";
const user: HookUser = { id: "8484b834-f29e-4af2-bf42-80644d154f76", email: CURRENT, phone: "61412345678" };

const data = (over: HookEmailData = {}): HookEmailData => ({
  token: "305805",
  token_hash: "pkce_7d5b7b1964cf5d388340a7f04f1dbb5e",
  redirect_to: "https://www.spectrumweb.co/auth/callback?next=%2Fguides",
  email_action_type: "signup",
  site_url: "https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1",
  token_new: "",
  token_hash_new: "",
  old_email: "",
  old_phone: "",
  provider: "",
  factor_type: "",
  ...over,
});

const plan = (over: HookEmailData = {}, who: HookUser = user) =>
  planAuthEmails({ user: who, email_data: data(over) }, config);

function rawLink(mail: AuthEmail) {
  if ("confirmationUrl" in mail.props) return mail.props.confirmationUrl;
  if ("actionLink" in mail.props) return mail.props.actionLink;
  return null;
}

function linkOf(mail: AuthEmail) {
  const raw = rawLink(mail);
  if (!raw) throw new Error(`${mail.template} has no link`);
  return new URL(raw);
}

const query = (url: URL) => Object.fromEntries(url.searchParams);

describe("planAuthEmails — links", () => {
  it.each([
    ["signup", "ConfirmSignup", "Confirm your email for Spectrum Web Co"],
    ["invite", "Invite", "You're invited to Spectrum Web Co"],
    ["magiclink", "MagicLink", "Your Spectrum Web Co sign-in link"],
    ["email", "MagicLink", "Your Spectrum Web Co sign-in link"],
    ["recovery", "PasswordReset", "Get back into your Spectrum Web Co account"],
  ])("%s → %s to user.email through /auth/confirm", (type, template, subject) => {
    const [first, ...rest] = plan({ email_action_type: type });
    expect(rest).toHaveLength(0);
    const mail = must(first, "sign-in email");
    expect(mail).toMatchObject({ template, to: CURRENT, subject });
    const link = linkOf(mail);
    expect(`${link.origin}${link.pathname}`).toBe("https://www.spectrumweb.co/auth/confirm");
    expect(query(link)).toEqual({ token_hash: "pkce_7d5b7b1964cf5d388340a7f04f1dbb5e", type, next: "/guides" });
  });

  it("puts the one-time code in sign-in emails", () => {
    const [mail] = plan({ email_action_type: "magiclink" });
    expect(must(mail, "sign-in email").props).toMatchObject({ token: "305805" });
  });

  it("falls back to /account when redirect_to is missing, the site root, or unsafe", () => {
    for (const redirect_to of [
      "",
      "https://www.spectrumweb.co",
      "https://www.spectrumweb.co/auth/callback?next=%2F%2Fevil.example",
    ]) {
      const [mail] = plan({ email_action_type: "magiclink", redirect_to });
      expect(query(linkOf(must(mail, "sign-in email"))).next).toBe("/account");
    }
    const [deep] = plan({
      email_action_type: "magiclink",
      redirect_to: "https://www.spectrumweb.co/guides/agents?ref=mail",
    });
    expect(query(linkOf(must(deep, "sign-in email"))).next).toBe("/guides/agents?ref=mail");
  });

  it("never forwards a cross-origin redirect_to: the link stays on this app with the default next", () => {
    for (const redirect_to of [
      "http://localhost:3000/auth/callback?next=%2Faccount",
      "https://os.swcstudio.space/auth/callback",
      "https://www.spectrumweb.co.attacker.example/auth/callback?next=%2Fguides",
    ]) {
      const [mail] = plan({ email_action_type: "magiclink", redirect_to });
      const link = linkOf(must(mail, "sign-in email"));
      expect(`${link.origin}${link.pathname}`).toBe("https://www.spectrumweb.co/auth/confirm");
      expect(query(link)).toEqual({ token_hash: "pkce_7d5b7b1964cf5d388340a7f04f1dbb5e", type: "magiclink", next: "/account" });
    }
  });

  it("reauthentication sends the code only", () => {
    const [mail] = plan({ email_action_type: "reauthentication", token_hash: "" });
    expect(mail).toEqual({
      template: "VerificationCode",
      to: CURRENT,
      subject: "Your Spectrum Web Co verification code",
      props: { token: "305805" },
    });
  });
});

describe("planAuthEmails — email change", () => {
  const changing: HookUser = { ...user, new_email: NEW };

  it("secure email change: current address gets token_hash_new, new address gets token_hash", () => {
    const mails = plan(
      {
        email_action_type: "email_change",
        token: "111111",
        token_hash: "hash_for_new_address",
        token_new: "222222",
        token_hash_new: "hash_for_current_address",
      },
      changing,
    );
    expect(
      mails.map((mail) => [mail.template, mail.to, query(linkOf(mail)).token_hash, query(linkOf(mail)).type]),
    ).toEqual([
      ["ChangeEmail", CURRENT, "hash_for_current_address", "email_change"],
      ["ChangeEmail", NEW, "hash_for_new_address", "email_change"],
    ]);
    for (const mail of mails) expect(mail.props).toMatchObject({ email: CURRENT, newEmail: NEW });
  });

  it("single email change: one email to the new address with token_hash", () => {
    const mails = plan(
      { email_action_type: "email_change", token: "333333", token_hash: "hash_for_new_address" },
      changing,
    );
    expect(mails).toHaveLength(1);
    expect(must(mails[0], "email change").to).toBe(NEW);
    expect(query(linkOf(must(mails[0], "email change"))).token_hash).toBe("hash_for_new_address");
  });

  it("adding an email to an account without one sends only to the new address", () => {
    const mails = plan(
      { email_action_type: "email_change", token_hash: "hash_for_new_address" },
      { id: user.id, new_email: NEW },
    );
    expect(mails.map((mail) => mail.to)).toEqual([NEW]);
    expect(must(mails[0], "new-address email").props).toMatchObject({ email: "", newEmail: NEW });
  });

  it("rejects an email change without user.new_email", () => {
    expect(() => plan({ email_action_type: "email_change" })).toThrow(AuthEmailError);
  });
});

describe("planAuthEmails — security notifications", () => {
  it.each([
    ["password_changed_notification", "password_changed", CURRENT, {}],
    [
      "email_changed_notification",
      "email_changed",
      "priya@oldmail.com",
      { oldEmail: "priya@oldmail.com", email: CURRENT },
    ],
    ["phone_changed_notification", "phone_changed", CURRENT, { oldPhone: "+61400111222", phone: "+61412345678" }],
    ["identity_linked_notification", "identity_linked", CURRENT, { provider: "Google" }],
    ["identity_unlinked_notification", "identity_unlinked", CURRENT, { provider: "X" }],
    ["mfa_factor_enrolled_notification", "mfa_factor_enrolled", CURRENT, { factorType: "Authenticator app" }],
    ["mfa_factor_unenrolled_notification", "mfa_factor_unenrolled", CURRENT, { factorType: "Text message code" }],
  ])("%s → SecurityNotice(%s) to %s", (type, kind, to, props) => {
    const extra: Record<string, HookEmailData> = {
      email_changed_notification: { old_email: "priya@oldmail.com" },
      phone_changed_notification: { old_phone: "61400111222" },
      identity_linked_notification: { provider: "google" },
      identity_unlinked_notification: { provider: "twitter" },
      mfa_factor_enrolled_notification: { factor_type: "totp" },
      mfa_factor_unenrolled_notification: { factor_type: "phone" },
    };
    const mails = plan({ email_action_type: type, token: "", token_hash: "", ...extra[type] });
    expect(mails).toHaveLength(1);
    expect(mails[0]).toMatchObject({ template: "SecurityNotice", to, props: { kind, ...props } });
    expect(must(mails[0], "security notice").subject).toMatch(/Spectrum Web Co/);
  });

  it("falls back to user.email when email_changed has no old_email", () => {
    expect(must(plan({ email_action_type: "email_changed_notification" })[0], "email change notice").to).toBe(CURRENT);
  });
});

describe("planAuthEmails — errors and coverage", () => {
  it("rejects unknown types, missing recipients and missing token hashes", () => {
    expect(() => plan({ email_action_type: "carrier_pigeon" })).toThrow(AuthEmailError);
    expect(() => plan({ email_action_type: "signup" }, { id: user.id })).toThrow(AuthEmailError);
    expect(() => plan({ email_action_type: "recovery", token_hash: "" })).toThrow(AuthEmailError);
    expect(() => planAuthEmails({}, config)).toThrow(AuthEmailError);
  });

  it.each(authEmailActionTypes)("%s renders a branded email", async (type) => {
    const mails = plan(
      { email_action_type: type, token_hash_new: type === "email_change" ? "hash_for_current_address" : "" },
      { ...user, new_email: NEW },
    );
    expect(mails.length).toBeGreaterThan(0);
    for (const mail of mails) {
      const html = await render(authEmailElement(mail));
      expect(html).toContain("Spectrum Web Co");
      expect(html).toContain("https://www.spectrumweb.co/email/logo.png");
      const raw = rawLink(mail);
      if (raw) expect(html).toContain(raw.replace(/&/g, "&amp;"));
    }
  });
});
