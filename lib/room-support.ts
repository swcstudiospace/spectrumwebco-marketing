// Join-page support: the unsupported-browser capability gate and the headed
// copy for the over/unsupported join states. Client-safe on purpose — no Daily
// import, no Convex runtime — so the node test project can cover it and
// components/draft/MingRoom.tsx can render it verbatim.

// True when this browser can join a Daily room. The server has no window, so
// server render stays on the join path and the client corrects on mount (no
// hydration mismatch, no navigator crash in SSR).
export function canJoinInBrowser(): boolean {
  if (typeof window === "undefined") return true;
  if (typeof window.RTCPeerConnection === "undefined") return false;
  return typeof window.navigator?.mediaDevices?.getUserMedia === "function";
}

export const JOIN_COPY = {
  over: {
    title: "This call has finished.",
    body: "The video room for this meeting is closed. Everything discussed is still in the transcript below — and you can book a new time whenever you're ready.",
    action: "Book a new time",
  },
  unsupported: {
    title: "Your browser can't join the call.",
    body: "Join from a recent Chrome, Safari or Firefox on your phone or laptop to meet Ming on this page. Your draft notes below still work — or book a time and join from a supported browser.",
    action: "Book a time",
  },
} as const;
