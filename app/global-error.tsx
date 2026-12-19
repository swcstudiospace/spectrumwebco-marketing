"use client";

import { site } from "@/lib/content";

// Only reached when the root layout itself throws. It replaces the layout, so it brings its own document and
// none of the site styles: plain, readable defaults on the OS color scheme.
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en-AU">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", colorScheme: "light dark" }}>
        <main style={{ maxWidth: "36rem", margin: "20vh auto", padding: "0 1.5rem" }}>
          <h1 style={{ fontSize: "1.75rem", margin: "0 0 1rem" }}>Spectrum Web Co is having a problem.</h1>
          <p role="alert" style={{ lineHeight: 1.6 }}>
            Nothing you entered was lost or sent. Try again, and if it keeps happening, email {site.email}.
            {error.digest ? ` Reference ${error.digest}.` : ""}
          </p>
          <button type="button" onClick={() => retry()} style={{ font: "inherit", padding: "0.6rem 1.2rem", cursor: "pointer" }}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
