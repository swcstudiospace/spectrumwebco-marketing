"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { LockIcon } from "@/components/Lock";

const SESSION = /(?:^|;\s*)sb-[^=;]+-auth-token(?:\.\d+)?=/;
const EVENTS = ["focus", "pageshow", "storage", "swc-auth"] as const;

function read() {
  return SESSION.test(document.cookie);
}

function subscribe(notify: () => void) {
  EVENTS.forEach((type) => window.addEventListener(type, notify));
  document.addEventListener("visibilitychange", notify);
  return () => {
    EVENTS.forEach((type) => window.removeEventListener(type, notify));
    document.removeEventListener("visibilitychange", notify);
  };
}

export function useSignedIn() {
  usePathname();
  return useSyncExternalStore(subscribe, read, () => false);
}

export function MemberLock({ className }: { className?: string }) {
  const signedIn = useSignedIn();
  if (signedIn) return null;
  return (
    <>
      <LockIcon className={className} />
      <span className="visually-hidden"> (members only)</span>
    </>
  );
}

export function MemberLink({
  href,
  label,
  lockedClassName,
  lockClassName,
}: {
  href: string;
  label: string;
  lockedClassName: string;
  lockClassName: string;
}) {
  const signedIn = useSignedIn();
  return (
    <Link href={href} className={signedIn ? undefined : lockedClassName}>
      {label}
      <MemberLock className={lockClassName} />
    </Link>
  );
}
