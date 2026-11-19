"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const FIRST_DELAY_MS = 8_000;
const MAX_DELAY_MS = 60_000;
const MAX_ATTEMPTS = 30;

// Polls the server for the finished draft. The delay doubles from 8s up to 60s and
// polling stops after 30 refreshes, so a draft that never finishes stops costing
// requests. A hidden tab does not poll; it refreshes once when it is shown again.
export function RefreshDraft() {
  const router = useRouter();
  useEffect(() => {
    let attempts = 0;
    let timer: number | undefined;

    const schedule = () => {
      if (attempts >= MAX_ATTEMPTS || document.hidden) return;
      const delay = Math.min(FIRST_DELAY_MS * 2 ** attempts, MAX_DELAY_MS);
      timer = window.setTimeout(refresh, delay);
    };

    function refresh() {
      timer = undefined;
      attempts += 1;
      router.refresh();
      schedule();
    }

    const onVisibilityChange = () => {
      window.clearTimeout(timer);
      timer = undefined;
      if (!document.hidden && attempts < MAX_ATTEMPTS) refresh();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    schedule();
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [router]);
  return null;
}
