import { createRoot } from "react-dom/client";
import { ConvexClientProvider } from "@/components/ConvexProvider";
import { LiveCompanionDraft } from "@/components/draft/LiveCompanionDraft";
import { buildCallScene, type CallScene } from "@/lib/call-scene";
import { cardFor, joinFor, QA_TOKEN, roomFor, type QAState } from "./fixtures/cards";

declare global {
  interface Window {
    __QA__?: { room: unknown; card: unknown; join: string; screen: string };
    __GENUI_USED__?: boolean;
    __QA_TRANSCRIPT__?: boolean;
    __QA_ALERT__?: boolean;
  }
}
function readState(): QAState {
  const raw = new URLSearchParams(window.location.search).get("state") ?? "open";
  const known: QAState[] = [
    "early",
    "open",
    "joining",
    "live-empty",
    "live-plan",
    "chapter",
    "sharing",
    "over",
    "unsupported",
    "join-failed",
  ];
  return (known as string[]).includes(raw) ? (raw as QAState) : "open";
}

const state = readState();
// ?transcript=1 replays a multi-turn fixture (one long utterance) through the
// Daily stub's app-message path, so the caption plate and the transcript log
// render. ?alert=1 makes the stub's microphone toggle throw, so the
// production toggle path sets audio.error and the alert plate renders.
window.__QA_TRANSCRIPT__ = new URLSearchParams(window.location.search).get("transcript") === "1";
window.__QA_ALERT__ = new URLSearchParams(window.location.search).get("alert") === "1";

// Unsupported-browser state: remove the capabilities before mount so
// canJoinInBrowser returns false. Product code is not edited to force this.
if (state === "unsupported") {
  try {
    delete (window as unknown as Record<string, unknown>).RTCPeerConnection;
  } catch {
    (window as unknown as Record<string, unknown>).RTCPeerConnection = undefined;
  }
  try {
    Object.defineProperty(window.navigator, "mediaDevices", { value: undefined, configurable: true });
  } catch {
    /* navigator already without mediaDevices */
  }
}

const now = Date.now();
const card = cardFor(state);
window.__QA__ = {
  room: roomFor(state, now),
  card,
  join: joinFor(state),
  screen: state === "sharing" ? "playable" : "off",
};

// The /api/meetings/genui fetch is stubbed here with a window.fetch wrapper
// (no product change). It returns a recognisably reordered scene — the
// catalogue slides reversed with source "model" — so the setRemote path (not
// just buildCallScene) is what renders in GenDeck.
const originalFetch = window.fetch.bind(window);
window.fetch = (async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (url.includes("/api/meetings/genui")) {
    window.__GENUI_USED__ = true;
    const base = buildCallScene({ planId: card.planId ?? null });
    const reordered: CallScene = { ...base, source: "model", slides: [...base.slides].reverse() };
    return new Response(JSON.stringify(reordered), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }
  return originalFetch(input, init);
}) as typeof window.fetch;

const root = document.getElementById("root");
// ?lateprovider=1 mounts under the stub provider so its lazy-client swap
// remounts the room exactly as production does; every other run renders the
// room directly, as before.
const lateProviderMount = new URLSearchParams(window.location.search).get("lateprovider") === "1";
const app = <LiveCompanionDraft token={QA_TOKEN} initialCard={card} />;
if (root) {
  createRoot(root).render(lateProviderMount ? <ConvexClientProvider>{app}</ConvexClientProvider> : app);
}
