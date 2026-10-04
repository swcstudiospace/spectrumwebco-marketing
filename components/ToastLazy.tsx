"use client";

import dynamic from "next/dynamic";

const Toast = dynamic(() => import("@/components/Toast").then((m) => m.Toast), { ssr: false });

export function ToastLazy() {
  return <Toast />;
}
