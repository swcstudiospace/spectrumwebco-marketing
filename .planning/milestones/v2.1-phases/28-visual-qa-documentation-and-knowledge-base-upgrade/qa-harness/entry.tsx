import { createRoot } from "react-dom/client";
import { ConvexClientProvider } from "@/components/ConvexProvider";
import { LiveCompanionDraft } from "@/components/draft/LiveCompanionDraft";
import { buildCallScene, type CallScene } from "@/lib/call-scene";
import { buildPlanScene } from "@/lib/ming-build-plan-scene";
import { cardFor, joinFor, QA_TOKEN, roomFor, type QAState } from "./fixtures/cards";

declare global {
  interface Window {
    __QA__?: { room: unknown; card: unknown; join: string; screen: string };
    __GENUI_USED__?: boolean;
    __QA_TRANSCRIPT__?: boolean;
    __QA_ALERT__?: boolean;
    __QA_BOARD__?: {
      requests: number;
      held: Array<(reply?: { status?: number; scene?: unknown }) => void>;
      hold: boolean;
      resolve: () => void;
      blocked: string[];
      history: Array<{ at: number; body: unknown; aborted: boolean; scene: CallScene }>;
      replies: Array<{ status?: number; scene?: unknown }>;
      resolveNext: (index: number, reply?: { status?: number; scene?: unknown }) => void;
      setCard: (next: typeof card) => void;
    };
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
const boardMode = new URLSearchParams(window.location.search).get("board-ended") === "1";
if (boardMode) {
  window.__QA_BOARD__ = {
    requests: 0,
    held: [],
    blocked: [],
    history: [],
    replies: [],
    resolveNext(index, reply) { this.held[index]?.(reply); },
    hold: false,
    resolve() { this.held.shift()?.(); },
    setCard() {},
  };
}
const originalFetch = window.fetch.bind(window);
window.fetch = (async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (url.includes("/api/meetings/genui")) {
    if (boardMode && window.__QA_BOARD__) {
      const control = window.__QA_BOARD__;
      control.requests += 1;
      const body = JSON.parse(String(init?.body ?? "{}")) as { planId?: string | null; chapterSlug?: string | null };
      const current = window.__QA__?.card as typeof card;
      const shapeChoice = current.planId === body.planId ? current.shapeChoice : undefined;
      const base = buildCallScene({ planId: body.planId ?? null, shapeChoice, chapterSlug: body.chapterSlug, beats: current });
      const model = body.planId ? buildPlanScene(body.planId, current) : null;
      const scene: CallScene = { ...base, source: "model", ...(model ? { sceneModel: model, focus: { nodes: [model.nodes[0].id] } } : {}) };
      const record = { at: Date.now(), body, aborted: false, scene };
      control.history.push(record);
      init?.signal?.addEventListener("abort", () => { record.aborted = true; }, { once: true });
      const respond = (reply?: { status?: number; scene?: unknown }) => new Response(JSON.stringify(reply?.scene ?? scene), { status: reply?.status ?? 200, headers: { "content-type": "application/json" } });
      if (control.hold) {
        const { promise, resolve } = Promise.withResolvers<Response>();
        control.held.push((reply) => resolve(respond(reply)));
        return promise;
      }
      return respond(control.replies.shift());
    }
    window.__GENUI_USED__ = true;
    const body = JSON.parse(String(init?.body ?? "{}")) as { planId?: string | null; chapterSlug?: string | null };
    const current = window.__QA__?.card as typeof card;
    const base = buildCallScene({ planId: body.planId ?? null, shapeChoice: current.planId === body.planId ? current.shapeChoice : undefined, chapterSlug: body.chapterSlug, beats: current });
    const reordered: CallScene = { ...base, source: "model", slides: [...base.slides].reverse() };
    return new Response(JSON.stringify(reordered), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }
  if (boardMode) {
    window.__QA_BOARD__?.blocked.push(url);
    throw new Error(`Unexpected harness fetch: ${url}`);
  }
  return originalFetch(input, init);
}) as typeof window.fetch;

const root = document.getElementById("root");
// ?lateprovider=1 mounts under the stub provider so its lazy-client swap
// remounts the room exactly as production does; every other run renders the
// room directly, as before.
const lateProviderMount = new URLSearchParams(window.location.search).get("lateprovider") === "1";
const rootElement = root ? createRoot(root) : null;
const render = (nextCard = card) => {
  const app = <LiveCompanionDraft token={QA_TOKEN} initialCard={nextCard} />;
  rootElement?.render(lateProviderMount ? <ConvexClientProvider>{app}</ConvexClientProvider> : app);
};
if (window.__QA_BOARD__) {
  window.__QA_BOARD__.setCard = (nextCard) => {
    if (window.__QA__) window.__QA__.card = nextCard;
    render(nextCard);
  };
}
render();
