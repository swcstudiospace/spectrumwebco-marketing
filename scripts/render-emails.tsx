import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { render } from "@react-email/components";
import type { ReactElement } from "react";
import {
  AccountWelcome,
  ChangeEmail,
  ConfirmSignup,
  ContactNotification,
  ContactReceived,
  Invite,
  MagicLink,
  MeetingConfirmed,
  MeetingInvite,
  MeetingNotification,
  MeetingRecap,
  NewsletterConfirm,
  NewsletterIssue,
  NewsletterWelcome,
  PasswordReset,
  RepoAccessReceived,
  RepoAccessRequested,
  SecurityNotice,
  VerificationCode,
  accountWelcomeSubject,
  changeEmailSubject,
  confirmSignupSubject,
  contactNotificationSubject,
  contactReceivedSubject,
  inviteSubject,
  magicLinkSubject,
  meetingConfirmedSubject,
  meetingInviteSubject,
  meetingNotificationSubject,
  meetingRecapSubject,
  newsletterConfirmSubject,
  newsletterIssueSubject,
  newsletterWelcomeSubject,
  passwordResetSubject,
  repoAccessReceivedSubject,
  repoAccessRequestedSubject,
  securityNoticeSubject,
  securityNotices,
  verificationCodeSubject,
  type SecurityNoticeKind,
} from "../emails";
import { authEmailActionTypes, planAuthEmails } from "../lib/auth-email";
import { authEmailElement } from "../lib/mailers";
import { keyExcerpts } from "../lib/recap";

type Preview = { name: string; subject: string; element: ReactElement };

const root = process.cwd();
const previewDir = path.join(root, "emails-preview");
const supabaseDir = path.join(root, "supabase", "templates");
const unsubscribeUrl = "https://www.spectrumweb.co/newsletter/unsubscribe?token=sample-token";

const contact = {
  name: "Priya Raman",
  email: "priya@harbourlogistics.com.au",
  phone: "+61 412 345 678",
  preferred: "call" as const,
  need: "Ship a Product",
  message:
    "We've got a half-built dispatch tool that uses an LLM to triage delivery exceptions. It works in demos but falls over with real data.\n\nKeen to talk about getting it production-ready over the next quarter.",
};

const meeting = {
  name: "Jordan Lee",
  email: "jordan@northshorehealth.com.au",
  phone: "+61 400 111 222",
  company: "North Shore Health",
  topic: "AI intake assistant for a clinic network",
  notes: "We run six clinics across Sydney and want to cut admin time on patient intake.",
  when: "Thursday 9 October, 10:30 am",
  timezone: "Australia/Sydney",
  roomUrl: "https://tavus.daily.co/c1",
};

const transcript = [
  {
    role: "assistant" as const,
    content: "Hi Jordan, thanks for joining. I'm Ming, the SI host for Spectrum Web Co. What are you hoping to build?",
  },
  {
    role: "user" as const,
    content:
      "We run six clinics and intake is still mostly paper forms and phone calls. I'd like an assistant that handles bookings and pre-visit questions.",
  },
  {
    role: "assistant" as const,
    content: "Got it. Which systems would it need to work with, and who would use it day to day?",
  },
  {
    role: "user" as const,
    content:
      "Our practice management software has an API. Front-desk staff would review anything the assistant can't resolve.",
  },
  { role: "assistant" as const, content: "Thanks. What would a good outcome look like three months from now?" },
  {
    role: "user" as const,
    content: "Front desk spending half the time on intake, and patients getting answers after hours.",
  },
  {
    role: "assistant" as const,
    content: "That's clear. Ove reads the transcript and will follow up with you personally in writing.",
  },
];

const previews: Preview[] = [
  {
    name: "ContactReceived",
    subject: contactReceivedSubject,
    element: (
      <ContactReceived name={contact.name} preferred={contact.preferred} phone={contact.phone} need={contact.need} />
    ),
  },
  {
    name: "ContactReceivedEmail",
    subject: contactReceivedSubject,
    element: <ContactReceived preferred="email" need="Recruiting & Talent Placement" />,
  },
  {
    name: "ContactNotification",
    subject: contactNotificationSubject(contact),
    element: <ContactNotification {...contact} />,
  },
  {
    name: "NewsletterConfirm",
    subject: newsletterConfirmSubject,
    element: <NewsletterConfirm confirmUrl="https://www.spectrumweb.co/newsletter/confirm?token=sample-token" />,
  },
  {
    name: "NewsletterWelcome",
    subject: newsletterWelcomeSubject,
    element: <NewsletterWelcome unsubscribeUrl={unsubscribeUrl} />,
  },
  {
    name: "NewsletterIssue",
    subject: newsletterIssueSubject({ title: "Bots vs agents: what's the difference and why bots are the future" }),
    element: (
      <NewsletterIssue
        title="Bots vs agents: what's the difference and why bots are the future"
        intro="This month: the bots-versus-agents post, the KanbanOS platform page, and a plain-English guide to dApps."
        items={[
          {
            title: "Bots vs agents: what's the difference and why bots are the future",
            summary:
              "An agent is a model in a loop inside your session. A bot is an agent with its own computer, memory, schedule and identity. Why we think bots win.",
            url: "https://www.spectrumweb.co/blog/bots-vs-agents",
          },
          {
            title: "KanbanOS: Agentic SDLC Platform",
            summary:
              "KanbanOS plans work before your SI coding agents start, shares memory and skills across every runtime, and runs delivery on a board your team controls.",
            url: "https://www.spectrumweb.co/products/kanbanos",
          },
          {
            title: "What is a dApp (decentralised application) and why it's beneficial",
            summary:
              "A plain-English guide to decentralised applications. How dApps work, where they beat traditional apps, the honest trade-offs, and Ethereum vs Solana.",
            url: "https://www.spectrumweb.co/blog/what-is-a-dapp",
          },
        ]}
        unsubscribeUrl={unsubscribeUrl}
      />
    ),
  },
  {
    name: "MeetingConfirmed",
    subject: meetingConfirmedSubject({ mode: "scheduled", when: meeting.when }),
    element: (
      <MeetingConfirmed
        name={meeting.name}
        when={meeting.when}
        timezone={meeting.timezone}
        roomUrl={meeting.roomUrl}
        mode="scheduled"
        topic={meeting.topic}
      />
    ),
  },
  {
    name: "MeetingConfirmedNow",
    subject: meetingConfirmedSubject({ mode: "now", when: "Wednesday 1 October, 2:15 pm" }),
    element: (
      <MeetingConfirmed
        name={meeting.name}
        when="Wednesday 1 October, 2:15 pm"
        timezone={meeting.timezone}
        roomUrl={meeting.roomUrl}
        mode="now"
        topic={meeting.topic}
      />
    ),
  },
  {
    name: "MeetingInvite",
    subject: meetingInviteSubject({ startsAt: meeting.when }),
    element: (
      <MeetingInvite
        name={meeting.name}
        meetingUrl="https://www.spectrumweb.co/meeting/sample-token"
        startsAt={meeting.when}
      />
    ),
  },
  {
    name: "MeetingNotification",
    subject: meetingNotificationSubject({ name: meeting.name, when: meeting.when, mode: "scheduled" }),
    element: <MeetingNotification {...meeting} mode="scheduled" />,
  },
  {
    name: "MeetingRecap",
    subject: meetingRecapSubject(meeting),
    element: (
      <MeetingRecap
        name={meeting.name}
        email={meeting.email}
        phone={meeting.phone}
        company={meeting.company}
        topic={meeting.topic}
        notes={meeting.notes}
        when={meeting.when}
        transcript={transcript}
        analysis={{
          summary: "Jordan runs six clinics and wants an AI intake assistant that handles bookings and pre-visit questions.",
          who: "Jordan Lee, operations lead at North Shore Health, a network of six clinics across Sydney.",
          goals: "Cut front-desk intake time in half and give patients answers after hours.",
          users: "Patients booking and preparing for visits; front-desk staff review anything the assistant can't resolve.",
          currentState: "Intake is mostly paper forms and phone calls. Their practice management software has an API.",
          timeline: "Wants the first version live before the new year.",
          decisionMakers: "Jordan and the clinic director, who signs off.",
          risks: "Patient health information means privacy and compliance need care; integration depends on the practice management API.",
          nextStep: "Send a written monthly scope for a first slice: bookings and pre-visit questions for one clinic.",
          questions: [
            "Which practice management system do you use, and can we see its API docs?",
            "Which clinic would pilot the first slice?",
            "What privacy or compliance reviews does a new patient-facing tool need to pass?",
          ],
        }}
      />
    ),
  },
  {
    name: "MeetingRecapFallback",
    subject: meetingRecapSubject(meeting),
    element: (
      <MeetingRecap
        name={meeting.name}
        email={meeting.email}
        company={meeting.company}
        topic={meeting.topic}
        when={meeting.when}
        transcript={transcript}
        excerpts={keyExcerpts(transcript).excerpts}
        questions={keyExcerpts(transcript).gaps}
        fallbackReason="Tavus's post-call analysis didn't arrive in time"
      />
    ),
  },
  {
    name: "RepoAccessRequested",
    subject: repoAccessRequestedSubject({ githubUsername: "priyaraman" }),
    element: (
      <RepoAccessRequested
        email="priya@harbourlogistics.com.au"
        githubUsername="priyaraman"
        note="Working through the agent orchestration guide and would love to see the reference implementation."
      />
    ),
  },
  {
    name: "RepoAccessReceived",
    subject: repoAccessReceivedSubject,
    element: <RepoAccessReceived githubUsername="priyaraman" />,
  },
  {
    name: "AccountWelcome",
    subject: accountWelcomeSubject,
    element: <AccountWelcome name="Priya Raman" />,
  },
];

const authHookUser = {
  id: "8484b834-f29e-4af2-bf42-80644d154f76",
  email: "priya@harbourlogistics.com.au",
  new_email: "priya.raman@harbourlogistics.com.au",
  phone: "61412345678",
};

const authHookPreviews: Preview[] = authEmailActionTypes.flatMap((type) => {
  const mails = planAuthEmails(
    {
      user: authHookUser,
      email_data: {
        token: "482915",
        token_hash: "pkce_sample_token_hash",
        redirect_to: "https://www.spectrumweb.co/auth/callback?next=%2Faccount",
        email_action_type: type,
        site_url: "https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1",
        token_new: type === "email_change" ? "730214" : "",
        token_hash_new: type === "email_change" ? "pkce_sample_token_hash_current" : "",
        old_email: "priya@oldmail.com",
        old_phone: "61400111222",
        provider: "google",
        factor_type: "totp",
      },
    },
    { appUrl: "https://www.spectrumweb.co", supabaseUrl: "https://xpfoidcvbwmpbwodjvqb.supabase.co" },
  );
  return mails.map((mail, index) => ({
    name: `AuthHook-${type}${mails.length > 1 ? `-${index === 0 ? "current" : "new"}` : ""}`,
    subject: mail.subject,
    element: authEmailElement(mail),
  }));
});

const placeholders = {
  confirmationUrl: ["https://supabase.placeholder/confirmation-url", "{{ .ConfirmationURL }}"],
  token: ["SUPABASE_TOKEN", "{{ .Token }}"],
  email: ["supabase-current@placeholder.email", "{{ .Email }}"],
  newEmail: ["supabase-new@placeholder.email", "{{ .NewEmail }}"],
  oldEmail: ["supabase-old@placeholder.email", "{{ .OldEmail }}"],
  phone: ["SUPABASE_PHONE", "{{ .Phone }}"],
  oldPhone: ["SUPABASE_OLD_PHONE", "{{ .OldPhone }}"],
  provider: ["SUPABASE_PROVIDER", "{{ .Provider }}"],
  factorType: ["SUPABASE_FACTOR_TYPE", "{{ .FactorType }}"],
} as const;

const supabaseSamples: Record<string, string> = {
  "{{ .ConfirmationURL }}":
    "https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/verify?token=sample&type=signup&redirect_to=https://www.spectrumweb.co/auth/callback",
  "{{ .Token }}": "482915",
  "{{ .Email }}": "priya@harbourlogistics.com.au",
  "{{ .NewEmail }}": "priya.raman@harbourlogistics.com.au",
  "{{ .OldEmail }}": "priya@oldmail.com",
  "{{ .Phone }}": "61412345678",
  "{{ .OldPhone }}": "61400111222",
  "{{ .Provider }}": "google",
  "{{ .FactorType }}": "totp",
};

const fillPlaceholders = (html: string) =>
  Object.values(placeholders).reduce((output, [sentinel, token]) => output.split(sentinel).join(token), html);

const supabaseTemplates: Preview[] = [
  {
    name: "magic-link",
    subject: magicLinkSubject,
    element: <MagicLink confirmationUrl={placeholders.confirmationUrl[0]} token={placeholders.token[0]} />,
  },
  {
    name: "confirm-signup",
    subject: confirmSignupSubject,
    element: <ConfirmSignup confirmationUrl={placeholders.confirmationUrl[0]} />,
  },
  {
    name: "invite",
    subject: inviteSubject,
    element: <Invite confirmationUrl={placeholders.confirmationUrl[0]} />,
  },
  {
    name: "change-email",
    subject: changeEmailSubject,
    element: (
      <ChangeEmail
        confirmationUrl={placeholders.confirmationUrl[0]}
        email={placeholders.email[0]}
        newEmail={placeholders.newEmail[0]}
      />
    ),
  },
  {
    name: "reset-password",
    subject: passwordResetSubject,
    element: <PasswordReset actionLink={placeholders.confirmationUrl[0]} />,
  },
  {
    name: "reauthentication",
    subject: verificationCodeSubject,
    element: <VerificationCode token={placeholders.token[0]} />,
  },
  ...(Object.keys(securityNotices) as SecurityNoticeKind[]).map((kind) => ({
    name: kind.replace(/_/g, "-"),
    subject: securityNoticeSubject({ kind }),
    element: (
      <SecurityNotice
        kind={kind}
        email={placeholders.email[0]}
        oldEmail={placeholders.oldEmail[0]}
        phone={placeholders.phone[0]}
        oldPhone={placeholders.oldPhone[0]}
        provider={placeholders.provider[0]}
        factorType={placeholders.factorType[0]}
      />
    ),
  })),
];

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

async function main() {
  await mkdir(previewDir, { recursive: true });
  await mkdir(supabaseDir, { recursive: true });

  const index: { file: string; name: string; subject: string }[] = [];

  for (const preview of [...previews, ...authHookPreviews]) {
    const html = await render(preview.element);
    const file = `${preview.name}.html`;
    await writeFile(path.join(previewDir, file), html, "utf8");
    index.push({ file, name: preview.name, subject: preview.subject });
    console.log(`emails-preview/${file}`);
  }

  for (const template of supabaseTemplates) {
    const html = fillPlaceholders(await render(template.element));
    const leftovers = Object.values(placeholders).filter(([sentinel]) => html.includes(sentinel));
    if (leftovers.length > 0) throw new Error(`Unreplaced placeholders in ${template.name}`);
    const file = `${template.name}.html`;
    await writeFile(path.join(supabaseDir, file), html, "utf8");
    const previewHtml = Object.entries(supabaseSamples).reduce(
      (output, [token, sample]) => output.split(token).join(sample),
      html,
    );
    await writeFile(path.join(previewDir, `supabase-${file}`), previewHtml, "utf8");
    index.push({ file: `supabase-${file}`, name: `Supabase: ${template.name}`, subject: template.subject });
    console.log(`supabase/templates/${file}`);
  }

  const list = index
    .map(
      (entry) =>
        `<li><a href="${entry.file}">${escapeHtml(entry.name)}</a><span>${escapeHtml(entry.subject)}</span></li>`,
    )
    .join("");
  const indexHtml = `<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Email previews — Spectrum Web Co</title><style>body{margin:0;padding:48px 20px;background:#f7f4ff;color:#1a0f33;font:16px/1.6 "DM Sans",Arial,sans-serif}main{max-width:720px;margin:0 auto}h1{font:700 28px/1.2 Arial,sans-serif;letter-spacing:-0.03em;margin:0 0 24px}ul{list-style:none;margin:0;padding:0;border-top:1px solid #ebe5f7}li{padding:14px 0;border-bottom:1px solid #ebe5f7;display:flex;flex-wrap:wrap;gap:4px 16px;justify-content:space-between}a{color:#5b21b6;font:700 13px/1.6 "Courier New",monospace;text-transform:uppercase;letter-spacing:0.08em}span{color:#4a3d6b;font-size:14px}</style></head><body><main><h1>Email previews</h1><ul>${list}</ul></main></body></html>`;
  await writeFile(path.join(previewDir, "index.html"), indexHtml, "utf8");
  console.log("emails-preview/index.html");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
