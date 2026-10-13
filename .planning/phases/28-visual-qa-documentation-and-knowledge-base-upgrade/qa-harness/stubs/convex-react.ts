// convex/react stub for the harness. useQuery returns fixture data chosen by
// URL query (roomInfo fixture per state, publicCard fixture per card variant);
// useAction returns a join fixture (ok / failed / never-resolving for joining).
// ConvexProvider/useConvex passthroughs keep components/ConvexProvider working.
//
// The function name is read with getFunctionName from convex/server so the real
// module is kept unless esbuild proves it cannot run in a plain page.
import { getFunctionName } from "convex/server";
import type { ReactNode } from "react";

type QA = {
  room: unknown;
  card: unknown;
  join: "ok" | "hang" | "fail";
};

function qa(): QA {
  return (window as unknown as { __QA__: QA }).__QA__;
}

function refName(ref: unknown): string | null {
  try {
    const name = getFunctionName(ref as never);
    return typeof name === "string" ? name : null;
  } catch {
    return null;
  }
}

export function useQuery(ref: unknown): unknown {
  const name = refName(ref);
  if (name === "room:roomInfo") return qa().room;
  if (name === "draft:publicCard") return qa().card;
  return undefined;
}

export function useAction(ref: unknown): (args: { token: string; emailKey?: string }) => Promise<unknown> {
  const name = refName(ref);
  return async (args) => {
    if (name === "room:joinRoom") {
      const w = window as unknown as Record<string, unknown>;
      w.__JOIN_COUNT__ = ((w.__JOIN_COUNT__ as number | undefined) ?? 0) + 1;
      // Greptile round 2: keep a shallow copy of the join arguments so the
      // late-provider cell can prove the emailed key survives the remount.
      w.__JOIN_ARGS__ = { ...args };
      const behavior = qa().join;
      if (behavior === "hang") return new Promise(() => {});
      if (behavior === "fail") return { ok: false, reason: "failed" };
      return { ok: true, url: "https://qa.invalid/room", name: "QA Visitor", conversationId: "qa-conv-1", chapterDocuments: { "qa-doc-how-we-build": "how-we-build", "qa-doc-video-intake": "video-intake", "qa-doc-convex-and-supabase": "convex-and-supabase", "qa-doc-rag-assistant": "rag-assistant", "qa-doc-consented-voice": "consented-voice", "qa-doc-member-dashboard": "member-dashboard" } };
    }
    return null;
  };
}

export function useMutation(): (...args: never[]) => Promise<null> {
  return async () => null;
}

export function useConvex(): null {
  return null;
}

export function ConvexProvider({ children }: { children: ReactNode }): ReactNode {
  return children;
}

export class ConvexReactClient {
  constructor() {}
}
