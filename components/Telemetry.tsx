"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { stripFragment } from "@/lib/meeting-link";

// Telemetry without the fragment: the first pageview ships location.href,
// hash included, so both components cut the URL at the hash through
// beforeSend. A server layout cannot pass function props, hence this client
// wrapper. The arrow indirection keeps each installed BeforeSend event type
// (analytics pageview/event, speed-insights vital) flowing into the generic.
export function Telemetry() {
  return (
    <>
      <Analytics beforeSend={(event) => stripFragment(event)} />
      <SpeedInsights beforeSend={(event) => stripFragment(event)} />
    </>
  );
}
