import AccountWelcome, { subject as accountWelcomeSubject } from "@/emails/AccountWelcome";
import ContactNotification, { subject as contactNotificationSubject, type ContactNotificationProps } from "@/emails/ContactNotification";
import ContactReceived, { subject as contactReceivedSubject } from "@/emails/ContactReceived";
import MeetingConfirmed, { subject as meetingConfirmedSubject, type MeetingConfirmedProps } from "@/emails/MeetingConfirmed";
import MeetingInvite, { subject as meetingInviteSubject } from "@/emails/MeetingInvite";
import MeetingNotification, { subject as meetingNotificationSubject, type MeetingNotificationProps } from "@/emails/MeetingNotification";
import MeetingRecap, { subject as meetingRecapSubject, type MeetingRecapProps } from "@/emails/MeetingRecap";
import MeetingCardLink, { subject as meetingCardLinkSubject } from "@/emails/MeetingCardLink";
import MeetingResource, { subject as meetingResourceSubject } from "@/emails/MeetingResource";
import NewsletterConfirm, { subject as newsletterConfirmSubject } from "@/emails/NewsletterConfirm";
import NewsletterIssue, { subject as newsletterIssueSubject, type NewsletterIssueProps } from "@/emails/NewsletterIssue";
import NewsletterWelcome, { subject as newsletterWelcomeSubject } from "@/emails/NewsletterWelcome";
import RepoAccessReceived, { subject as repoAccessReceivedSubject } from "@/emails/RepoAccessReceived";
import RepoAccessRequested, { subject as repoAccessRequestedSubject } from "@/emails/RepoAccessRequested";
import ChangeEmail from "@/emails/auth/ChangeEmail";
import ConfirmSignup from "@/emails/auth/ConfirmSignup";
import Invite from "@/emails/auth/Invite";
import MagicLink from "@/emails/auth/MagicLink";
import PasswordReset, { subject as passwordResetSubject } from "@/emails/auth/PasswordReset";
import SecurityNotice from "@/emails/auth/SecurityNotice";
import VerificationCode from "@/emails/auth/VerificationCode";
import type { AuthEmail } from "@/lib/auth-email";
import type { DraftCard } from "@/convex/lib/draft";
import { ownerEmail, sendEmail } from "@/lib/email";
import { lookupPlan } from "@/lib/ming-plans";
import { buildPlanScene } from "@/lib/ming-build-plan-scene";
import { checklistProgress } from "@/lib/discovery-checklist";
import { renderBuildPlanPdf, renderSceneBuildPlanPdf } from "@/lib/build-plan-pdf";

export function mailWelcome(to: string, name?: string) {
  return sendEmail({ to, subject: accountWelcomeSubject, react: <AccountWelcome name={name} /> });
}

export async function mailContact(props: ContactNotificationProps) {
  const [owner, sender] = await Promise.all([
    sendEmail({ to: ownerEmail(), subject: contactNotificationSubject(props), react: <ContactNotification {...props} />, replyTo: props.email }),
    sendEmail({
      to: props.email,
      subject: contactReceivedSubject,
      react: <ContactReceived name={props.name} preferred={props.preferred} phone={props.phone} need={props.need} />,
    }),
  ]);
  return owner || sender;
}

function listHeaders(unsubscribeUrl: string) {
  return { "List-Unsubscribe": `<${unsubscribeUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" };
}

export function mailNewsletterConfirm(to: string, confirmUrl: string) {
  return sendEmail({ to, subject: newsletterConfirmSubject, react: <NewsletterConfirm confirmUrl={confirmUrl} /> });
}

export function mailNewsletterWelcome(to: string, unsubscribeUrl: string) {
  return sendEmail({
    to,
    subject: newsletterWelcomeSubject,
    react: <NewsletterWelcome unsubscribeUrl={unsubscribeUrl} />,
    headers: listHeaders(unsubscribeUrl),
  });
}

export function mailNewsletterIssue(to: string, props: NewsletterIssueProps) {
  return sendEmail({
    to,
    subject: newsletterIssueSubject({ title: props.title }),
    react: <NewsletterIssue {...props} />,
    headers: listHeaders(props.unsubscribeUrl),
  });
}

export async function mailMeeting(
  visitor: MeetingConfirmedProps & { email: string; ics?: { filename: string; content: string } },
  owner: MeetingNotificationProps,
) {
  const { email, ics, ...props } = visitor;
  // The visitor email is the invitation: the /meeting/<token> card page button
  // with the what-to-expect copy. Without a card URL there is no room link yet,
  // so fall back to the confirmation copy ("your link follows shortly").
  const meetingUrl = props.cardUrl;
  return Promise.all([
    sendEmail({ to: ownerEmail(), subject: meetingNotificationSubject(owner), react: <MeetingNotification {...owner} />, replyTo: owner.email }),
    sendEmail({
      to: email,
      subject: meetingUrl ? meetingInviteSubject({ startsAt: props.when }) : meetingConfirmedSubject(props),
      react: meetingUrl ? <MeetingInvite name={props.name} meetingUrl={meetingUrl} startsAt={props.when} /> : <MeetingConfirmed {...props} />,
      attachments: !props.roomUrl && props.mode === "scheduled" && ics ? [ics] : undefined,
    }),
  ]);
}

export function mailMeetingLink(visitor: MeetingConfirmedProps & { email: string }) {
  const { email, ...props } = visitor;
  return sendEmail({ to: email, subject: meetingConfirmedSubject(props), react: <MeetingConfirmed {...props} /> });
}

export function mailResource(visitor: { name: string; email: string; planId: string; deckUrl: string; cardUrl?: string; idempotencyKey: string }) {
  const plan = lookupPlan(visitor.planId);
  const planTitle = plan?.title ?? visitor.planId;
  return sendEmail({
    to: visitor.email,
    idempotencyKey: visitor.idempotencyKey,
    subject: meetingResourceSubject({ planTitle }),
    react: <MeetingResource name={visitor.name} planTitle={planTitle} deckUrl={visitor.deckUrl} cardUrl={visitor.cardUrl} />,
  });
}

export function mailResourceOverview(visitor: { name: string; email: string; deckUrl: string; cardUrl?: string; idempotencyKey: string }) {
  const planTitle = "How we build";
  return sendEmail({
    to: visitor.email,
    idempotencyKey: visitor.idempotencyKey,
    subject: meetingResourceSubject({ planTitle }),
    react: <MeetingResource name={visitor.name} planTitle={planTitle} deckUrl={visitor.deckUrl} cardUrl={visitor.cardUrl} />,
  });
}

export function mailCardLink(visitor: { name: string; email: string; cardUrl: string; idempotencyKey: string }) {
  return sendEmail({
    to: visitor.email,
    idempotencyKey: visitor.idempotencyKey,
    subject: meetingCardLinkSubject,
    react: <MeetingCardLink name={visitor.name} cardUrl={visitor.cardUrl} />,
  });
}

// Post-call build-plan PDF on the mailResource pattern: same MeetingResource
// body and subject, plus a per-visitor PDF generated at send time from the
// Convex draft card and the plan catalogue entry. The render refuses blocked
// lines, so no dynamic PDF leaves here without a passing BANNED guard.
export async function mailBuildPlanPdf(visitor: {
  name: string;
  email: string;
  planId: string;
  deckUrl: string;
  draft?: DraftCard;
  cardUrl?: string;
  idempotencyKey: string;
}) {
  const plan = lookupPlan(visitor.planId);
  if (!plan) return false;
  const planTitle = plan.title;
  // One renderer for the automatic and in-call callers: the Phase 22 scene
  // carries the diagram, patterns, confirmed alternative and checklist
  // outcome. A null scene (unknown shape content or a blocked draft beat)
  // falls back to the text layout below, still BANNED-guarded.
  const scene = buildPlanScene(visitor.planId, visitor.draft ?? undefined);
  const pdf = scene
    ? await renderSceneBuildPlanPdf({
        name: visitor.name,
        scene,
        draft: visitor.draft,
        cardUrl: visitor.cardUrl,
        checklist: checklistProgress(visitor.draft),
      })
    : await renderBuildPlanPdf({
        name: visitor.name,
        planTitle,
        spoken: plan.spoken,
        firstSlice: plan.firstSlice,
        openQuestions: [...plan.openQuestions],
        boundaries: plan.boundaries,
        shapes: plan.shapes.map((shape) => ({ label: shape.label, spoken: shape.spoken })),
        draft: visitor.draft,
        cardUrl: visitor.cardUrl,
      });
  if (!pdf.ok) return false;
  const owner = ownerEmail().trim();
  const skipBcc = !owner || owner.toLowerCase() === visitor.email.trim().toLowerCase();
  return sendEmail({
    to: visitor.email,
    idempotencyKey: visitor.idempotencyKey,
    subject: meetingResourceSubject({ planTitle }),
    react: (
      <MeetingResource name={visitor.name} planTitle={planTitle} deckUrl={visitor.deckUrl} cardUrl={visitor.cardUrl} />
    ),
    attachments: [{ filename: `${visitor.planId}-build-plan.pdf`, content: pdf.bytes.toString("latin1") }],
    ...(skipBcc ? {} : { bcc: [owner] }),
  });
}

export function mailMeetingIssue(owner: MeetingNotificationProps) {
  return sendEmail({ to: ownerEmail(), subject: meetingNotificationSubject(owner), react: <MeetingNotification {...owner} />, replyTo: owner.email });
}

export function mailMeetingRecap(props: MeetingRecapProps) {
  return sendEmail({ to: ownerEmail(), subject: meetingRecapSubject(props), react: <MeetingRecap {...props} />, replyTo: props.email });
}

export function mailRepoAccess(email: string | undefined, githubUsername: string, note?: string) {
  const jobs = [
    sendEmail({
      to: ownerEmail(),
      subject: repoAccessRequestedSubject({ githubUsername }),
      react: <RepoAccessRequested email={email ?? "no email on account"} githubUsername={githubUsername} note={note} />,
      replyTo: email,
    }),
  ];
  if (email) jobs.push(sendEmail({ to: email, subject: repoAccessReceivedSubject, react: <RepoAccessReceived githubUsername={githubUsername} /> }));
  return Promise.all(jobs);
}

export function mailPasswordRecovery(to: string, actionLink: string) {
  return sendEmail({ to, subject: passwordResetSubject, react: <PasswordReset actionLink={actionLink} /> });
}

export function authEmailElement(mail: AuthEmail) {
  switch (mail.template) {
    case "ConfirmSignup":
      return <ConfirmSignup {...mail.props} />;
    case "Invite":
      return <Invite {...mail.props} />;
    case "MagicLink":
      return <MagicLink {...mail.props} />;
    case "PasswordReset":
      return <PasswordReset {...mail.props} />;
    case "ChangeEmail":
      return <ChangeEmail {...mail.props} />;
    case "VerificationCode":
      return <VerificationCode {...mail.props} />;
    case "SecurityNotice":
      return <SecurityNotice {...mail.props} />;
  }
}

export function mailAuth(mail: AuthEmail) {
  return sendEmail({ to: mail.to, subject: mail.subject, react: authEmailElement(mail) });
}
