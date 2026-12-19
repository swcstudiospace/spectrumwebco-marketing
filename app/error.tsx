"use client";

import Link from "next/link";

// The net under every route that has no boundary of its own: a throw in a page or a nested layout lands here,
// inside the root layout (header and footer stay), instead of on Next's blank "This page couldn't load".
export default function RouteError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main id="main" className="page-spine">
      <section className="chapter chapter--wide" aria-labelledby="route-error-title">
        <div className="chapter__inner">
          <p className="eyebrow">Something went wrong</p>
          <h1 className="chapter__title" id="route-error-title">
            This page hit a problem.
          </h1>
          <p className="body-copy" role="alert">
            Nothing you entered was lost or sent. Try again, and if it keeps happening, tell us what you were doing.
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
