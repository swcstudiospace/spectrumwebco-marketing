"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";

type Motion = typeof import("@/lib/motion");

let loaded: Motion | null = null;
let loading: Promise<Motion> | null = null;

function afterPaint() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
}

function load() {
  loading ??= Promise.all([import("@/lib/motion"), afterPaint()]).then(([m]) => (loaded = m));
  return loading;
}

function run(start: (m: Motion) => () => void) {
  let stop: (() => void) | null = null;
  let live = true;
  if (loaded) stop = start(loaded);
  else
    load().then((m) => {
      if (live) stop = start(m);
    });
  return () => {
    live = false;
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
