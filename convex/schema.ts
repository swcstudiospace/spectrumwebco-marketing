import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { recapFields } from "./lib/recap";

export default defineSchema({
  intakeEvents: defineTable({
    kind: v.union(
      v.literal("contact"),
      v.literal("newsletter"),
      v.literal("repo-access"),
    ),
    payload: v.any(),
    createdAt: v.number(),
  }).index("by_kind", ["kind"]),

  inboundEmails: defineTable({
    messageId: v.string(),
    threadId: v.optional(v.string()),
    from: v.string(),
    subject: v.optional(v.string()),
    snippet: v.optional(v.string()),
    receivedAt: v.number(),
  }).index("by_messageId", ["messageId"]),

  smsConsents: defineTable({
    phone: v.string(),
    consentedAt: v.number(),
    kinds: v.array(v.string()),
    stopped: v.boolean(),
    stoppedAt: v.optional(v.number()),
    // Double opt-in (OPTIN-02/03): consent counts only when confirmedAt is
    // set by a verified YES. Legacy rows carry kinds but no confirmedAt and
    // read as unconfirmed, so no migration is needed. optinDueAt is when the
    // outstanding confirmation is due, optinSentAt starts the YES window,
    // optinCount bounds unanswered confirmations, and pendingMeetings holds
    // the meeting ids awaiting their link after YES, newest first.
    confirmedAt: v.optional(v.number()),
    optinDueAt: v.optional(v.number()),
    optinSentAt: v.optional(v.number()),
    optinCount: v.optional(v.number()),
    pendingMeetings: v.optional(v.array(v.string())),
    // Double opt-in YES binding (phase 36): the outstanding text carries
    // optinCode, and a YES counts only when it echoes it. inboundSids keeps
    // the recent Twilio MessageSids a YES was applied for, so one inbound
    // message applies at most once.
    optinCode: v.optional(v.string()),
    // Wrong codes echoed against the outstanding optinCode. At
    // OPTIN_MAX_FAILURES the code is withdrawn and no YES confirms until a
    // new request issues a fresh code (and resets this). Absent reads as 0.
    optinFailures: v.optional(v.number()),
    inboundSids: v.optional(v.array(v.string())),
    updatedAt: v.number(),
  }).index("by_phone", ["phone"]),

  // One row per booking-confirmation SMS invite, so a duplicate or racing
  // send never texts twice. The row is claimed (sentAt unset) before the
  // provider call; sentAt is set only on provider success, and a failed send
  // deletes the claim so a retry can claim again.
  smsInvites: defineTable({
    meetingId: v.string(),
    phone: v.string(),
    sentAt: v.optional(v.number()),
  }).index("by_meeting", ["meetingId"]),

  outboundCalls: defineTable({
    meetingId: v.string(),
    phone: v.string(),
    status: v.union(v.literal("dialing"), v.literal("bridging"), v.literal("live"), v.literal("ended"), v.literal("failed")),
    callSid: v.optional(v.string()),
    xaiCallId: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_meeting", ["meetingId"])
    .index("by_status_updated", ["status", "updatedAt"])
    .index("by_call_sid", ["callSid"])
    .index("by_xai_call_id", ["xaiCallId"]),

  // One row per signed outbound operation nonce. A verified MAC is spent once, so a replayed signed call finds its
  // nonce already recorded and is refused.
  outboundOpNonces: defineTable({
    nonce: v.string(),
    createdAt: v.number(),
  }).index("by_nonce", ["nonce"]).index("by_created", ["createdAt"]),

  sweepCursors: defineTable({
    name: v.string(),
    cursor: v.optional(v.string()),
    windowStart: v.number(),
    updatedAt: v.number(),
  }).index("by_name", ["name"]),

  meetings: defineTable({
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    company: v.optional(v.string()),
    topic: v.string(),
    notes: v.optional(v.string()),
    mode: v.union(v.literal("now"), v.literal("scheduled")),
    startsAt: v.number(),
    endsAt: v.number(),
    timezone: v.string(),
    siteUrl: v.string(),
    ipHash: v.optional(v.string()),
    // D-03: this booking's SMS opt-in checkbox. Optional so rows created
    // before the field read as not opted in.
    smsOptIn: v.optional(v.boolean()),
    status: v.union(
      v.literal("requested"),
      v.literal("scheduled"),
      v.literal("joining"),
      v.literal("live"),
      v.literal("completed"),
      v.literal("failed"),
    ),
    // Room-only: the intro call lives in roomUrl; the Calendar/Meet fields are gone.
    tavusConversationId: v.optional(v.string()),
    voiceConversationId: v.optional(v.string()),
    voiceUrl: v.optional(v.string()),
    phoneCallId: v.optional(v.string()),
    voiceClaimedAt: v.optional(v.number()),
    voiceUncertainAt: v.optional(v.number()),
    voiceStartsAt: v.optional(v.number()),
    voiceEndsAt: v.optional(v.number()),
    roomUrl: v.optional(v.string()),
    roomClaimedAt: v.optional(v.number()),
    roomUncertainAt: v.optional(v.number()),
    cardToken: v.optional(v.string()),
    // Optional so legacy rows read as unverified (fail closed).
    emailKey: v.optional(v.string()),
    // Optional so legacy rows read as unverified (fail closed).
    emailVerifiedAt: v.optional(v.number()),
    draft: v.optional(
      v.object({
        goal: v.optional(v.string()),
        constraints: v.optional(v.string()),
        candidateArchitecture: v.optional(v.string()),
        firstSlice: v.optional(v.string()),
        openQuestion: v.optional(v.string()),
        planId: v.optional(v.string()),
        shapeChoice: v.optional(v.string()),
        askNext: v.optional(v.string()),
        splitA: v.optional(v.string()),
        splitB: v.optional(v.string()),
        observedOnScreen: v.optional(v.string()),
        preferredContact: v.optional(v.string()),
        preferredTimes: v.optional(v.string()),
        confirmed: v.optional(v.string()),
      }),
    ),
    transcript: v.optional(
      v.array(v.object({ role: v.union(v.literal("user"), v.literal("assistant")), content: v.string() })),
    ),
    transcriptTruncated: v.optional(v.boolean()),
    attempts: v.number(),
    joiningAt: v.optional(v.number()),
    recap: v.optional(recapFields),
    recapError: v.optional(v.string()),
    recapDueAt: v.optional(v.number()),
    recapClaimedAt: v.optional(v.number()),
    recapAttempts: v.optional(v.number()),
    recapSentAt: v.optional(v.number()),
    buildPlanPdfClaimedAt: v.optional(v.number()),
    buildPlanPdfSentAt: v.optional(v.number()),
    buildPlanPdfError: v.optional(v.string()),
    buildPlanPdfAttempts: v.optional(v.number()),
    buildPlanPdfDueAt: v.optional(v.number()),
    planSmsSentAt: v.optional(v.number()),
    planSmsAttempts: v.optional(v.number()),
    planSmsDueAt: v.optional(v.number()),
    voiceTranscript: v.optional(
      v.array(v.object({ role: v.union(v.literal("user"), v.literal("assistant")), content: v.string() })),
    ),
    voiceTranscriptTruncated: v.optional(v.boolean()),
    voiceRecap: v.optional(recapFields),
    voiceRecapError: v.optional(v.string()),
    voiceRecapSentAt: v.optional(v.number()),
    voiceRecapClaimedAt: v.optional(v.number()),
    voiceRecapDueAt: v.optional(v.number()),
    voiceRecapAttempts: v.optional(v.number()),
    resourcesSent: v.optional(v.array(v.string())),
    perceptionAnalysis: v.optional(v.string()),
    lastError: v.string(),
    createdAt: v.number(),
  })
    .index("by_start", ["startsAt"])
    .index("by_status_start", ["status", "startsAt"])
    .index("by_conversation", ["tavusConversationId"])
    .index("by_voice_conversation", ["voiceConversationId"])
    .index("by_phone_call", ["phoneCallId"])
    .index("by_card", ["cardToken"])
    .index("by_email", ["email", "createdAt"])
    .index("by_ip", ["ipHash", "createdAt"]),
});
