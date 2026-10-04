"use client";

import dynamic from "next/dynamic";

const Toast = dynamic(() => import("@/components/Toast").then((m) => m.Toast), { ssr: false });

type ToastDetail = {
  tone?: "ok" | "error";
  message?: string;
};

const MAX_BUFFERED = 5;

const pending: ToastDetail[] = [];
let settled = false;

function onCapture(event: Event) {
  if (settled) return;
  const detail = (event as CustomEvent<ToastDetail>).detail;
  if (!detail || typeof detail.message !== "string" || detail.message.trim() === "") return;
  pending.push(detail);
  if (pending.length > MAX_BUFFERED) pending.splice(0, pending.length - MAX_BUFFERED);
}

if (typeof window !== "undefined") {
  window.addEventListener("swc:toast", onCapture);
}

export function consumePendingToasts(): ToastDetail[] {
  settled = true;
  if (typeof window !== "undefined") {
    window.removeEventListener("swc:toast", onCapture);
  }
  return pending.splice(0, pending.length);
}

export function ToastLazy() {
  return <Toast />;
}
