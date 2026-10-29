"use client";

import Link from "next/link";

// The net under the sign-in page: whatever escapes the component-level boundaries lands here instead of on
// Next's blank "This page couldn't load". It renders its own <main>, because the page that owns it is gone.
export default function LoginError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main id="main" className="page-spine">
      <section className="chapter chapter--wide" aria-labelledby="login-error-title">
        <div className="chapter__inner">
          <p className="eyebrow">Members</p>
          <h1 className="chapter__title" id="login-error-title">
            The sign-in page hit a problem.
          </h1>
          <p className="body-copy" role="alert">
            Nothing was changed on your account. Try again, and if it keeps happening, tell us what you were doing.
            {error.digest ? ` Reference ${error.digest}.` : ""}
          </p>
          <div className="actions">
            <button type="button" className="btn btn--primary" onClick={() => retry()}>
              Try again
            </button>
            <Link href="/contact" className="btn btn--secondary">
              Talk to us
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
