"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";

type Motion = typeof import("@/lib/motion");

let loaded: Motion | null = null;
let loading: Promise<Motion> | null = null;
const pending = new Set<(m: Motion) => void>();

function afterPaint() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
}

function load() {
  if (loading) return;
  const attempt = Promise.all([import("@/lib/motion"), afterPaint()]).then(([m]) => (loaded = m));
  loading = attempt;
  void attempt.then(
    (m) => {
      // A later pathname attempt also restores still-mounted chrome that missed
      // the first load. Disposed page owners have already left this set.
      for (const start of pending) {
        pending.delete(start);
        start(m);
      }
    },
    () => {
      // Keep live owners waiting, but retry only on a subsequent run(), never
      // from this rejection handler. Successful module caching is untouched.
      if (loading === attempt) loading = null;
    },
  );
}

function run(start: (m: Motion) => () => void) {
  let stop: (() => void) | null = null;
  let live = true;
  const initialize = (m: Motion) => {
    if (live) stop = start(m);
  };
  if (loaded) initialize(loaded);
  else {
    pending.add(initialize);
    load();
  }
  return () => {
    live = false;
    pending.delete(initialize);
    stop?.();
  };
}

export function MotionRuntime() {
  const pathname = usePathname();

  useEffect(() => run((m) => m.initChrome()), []);

  useLayoutEffect(() => {
    const root = document.getElementById("main");
    if (!root) return;
    return run((m) => m.initPage(root));
  }, [pathname]);

  return null;
}
