import { randomUUID } from "node:crypto";
import { booking, contact } from "@/lib/content";
import { createMeetEvent } from "@/lib/google";
import { EMAIL, PHONE, origin, readBody, reply, text } from "@/lib/http";
import { mailMeeting } from "@/lib/mailers";
import { bookingStatus, openSlots } from "@/lib/meetings";
import { SLOT_MINUTES, ZONE, validZone, whenLabel } from "@/lib/slots";
import { rpc, RpcError } from "@/lib/supabase/rpc";
import { joinMeeting, webhookKey } from "@/lib/tavus";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await readBody(request);
  } catch {
    return reply({ ok: false, message: booking.states.failed }, 400);
  }
  if (text(body.website, 200)) return reply({ ok: true, message: booking.states.pending });

  const name = text(body.name, 120);
  const email = text(body.email, 200).toLowerCase();
  const company = text(body.company, 120);
  const phone = text(body.phone, 40);
  const notes = text(body.notes, 2000);
  const need = contact.needs.find((n) => n.value === text(body.topic, 40)) ?? contact.needs[contact.needs.length - 1];
  const mode = text(body.mode, 20) === "now" ? "now" : "scheduled";
  const zone = validZone(text(body.timezone, 60)) ? text(body.timezone, 60) : ZONE;
  const consent = ["yes", "true", "on"].includes(text(body.consent, 10));

  if (name.length < 2 || !EMAIL.test(email) || (phone && !PHONE.test(phone)) || !consent) {
    return reply({ ok: false, message: booking.states.failed }, 422);
  }

  const status = bookingStatus();
  if (!status.db) return reply({ ok: false, message: booking.states.failed }, 503);
  if (mode === "now" && !status.now) return reply({ ok: false, message: booking.states.failed }, 409);

  let start = new Date();
  if (mode === "scheduled") {
    start = new Date(text(body.starts_at, 40));
    const open = await openSlots();
    if (Number.isNaN(start.getTime()) || !open.some((s) => s.getTime() === start.getTime())) {
      return reply({ ok: false, message: booking.states.taken }, 409);
    }
  }
  const end = new Date(start.getTime() + SLOT_MINUTES * 60000);

  let id: string;
  try {
    id = await rpc<string>("site_meeting_create", {
      p: { name, email, phone, company, topic: need.label, notes, mode, starts_at: start.toISOString(), ends_at: end.toISOString(), timezone: zone },
    });
  } catch (err) {
    const taken = err instanceof RpcError && /slot_taken/.test(err.message);
    return reply({ ok: false, message: taken ? booking.states.taken : booking.states.failed }, taken ? 409 : 500);
  }

  const base = origin(request);
  let meetUrl = "";
  let eventId = "";
  if (status.calendar) {
    try {
      const event = await createMeetEvent({
        requestId: randomUUID(),
        summary: `Intro call — ${name}${company ? ` (${company})` : ""} × Spectrum Web Co`,
        description: [
          `Topic: ${need.label}`,
          notes ? `Notes: ${notes}` : "",
          "",
          "This intro call is hosted by our AI video agent (powered by Tavus) in Google Meet. The conversation is transcribed and shared with Ove at Spectrum Web Co, who follows up personally. Video isn’t recorded.",
          "",
          `Privacy: ${base}/privacy`,
        ]
          .filter((line, n, all) => line || all[n - 1])
          .join("\n"),
        start,
        end,
        attendees: [email],
      });
      meetUrl = event.meetUrl;
      eventId = event.id;
    } catch (err) {
      meetUrl = "";
      console.error("meeting calendar failed", {
        hop: "calendar",
        state: "requested",
        eventId: "",
        error: err instanceof Error ? err.message : String(err),
      });
    }
  } else {
    console.warn("meeting calendar skipped: not configured", { hop: "calendar", state: "requested", eventId: "" });
  }

  let state = meetUrl ? "scheduled" : "requested";
  let conversation = "";
  if (mode === "now" && meetUrl) {
    try {
      conversation = (
        await joinMeeting({ meetingUrl: meetUrl, name, company, topic: need.label, notes, callbackUrl: `${base}/api/tavus/webhook?key=${webhookKey()}` })
      ).id;
      state = "live";
    } catch (err) {
      state = "scheduled";
      console.error("meeting tavus failed", {
        hop: "tavus",
        state,
        eventId,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  const update = {
    p_id: id,
    p: { meet_url: meetUrl || null, calendar_event_id: eventId || null, tavus_conversation_id: conversation || null, status: state },
  };
  let updateOk = true;
  try {
    await rpc("site_meeting_update", update);
  } catch {
    try {
      // Immediate full-payload retry: safe because every concurrent status
      // writer (Tavus transcription_ready/shutdown webhooks, claim_due) acts
      // minutes after booking creation, never inside this millisecond retry
      // window — re-sending the same values cannot regress an advanced
      // terminal status, while omitting status would strand genuinely failed
      // first attempts at their initial status.
      await rpc("site_meeting_update", update);
    } catch (err) {
      updateOk = false;
      state = meetUrl ? state : "requested";
      console.error("meeting db update failed", {
        hop: "db-update",
        state,
        eventId,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  const when = mode === "now" ? "Now" : whenLabel(start, zone);
  const mailed = await mailMeeting(
    { name, email, when, timezone: zone, meetUrl, mode, topic: need.label },
    { name, email, phone: phone || undefined, company: company || undefined, topic: need.label, notes: notes || undefined, when: mode === "now" ? `Now (${whenLabel(start, ZONE)})` : whenLabel(start, ZONE), meetUrl: meetUrl || undefined, mode },
  );
  if (mailed.some((sent) => !sent)) {
    console.error("meeting mail failed", { hop: "mail", state, eventId, sent: mailed });
  }

  // 202 = accepted but link not persisted; dispatch/operator recovery via logged eventId + owner mail.
  return reply({
    ok: true,
    status: state,
    meetUrl,
    when,
    message: !updateOk && meetUrl ? booking.states.pending : (meetUrl ? (mode === "now" ? booking.states.joinNow : booking.confirm.title) : booking.states.pending),
  }, !updateOk ? 202 : 200);
}
