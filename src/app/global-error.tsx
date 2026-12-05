"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#e7edf2", color: "#1c2834", margin: 0 }}>
        <main id="main" style={{ maxWidth: 640, margin: "10vh auto", padding: 24 }}>
          <p style={{ letterSpacing: "0.16em", textTransform: "uppercase", color: "#0f3f73" }}>Plain Report</p>
          <h1 style={{ fontSize: 40 }}>The reading desk hit a serious error.</h1>
          <p>Refresh the page. If it keeps failing, the database file or the session secret may be missing.</p>
          {error.digest ? <p>Reference {error.digest}</p> : null}
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 16, padding: "10px 16px", background: "#0f3f73", color: "#f4f8fb", border: 0, borderRadius: 8 }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
