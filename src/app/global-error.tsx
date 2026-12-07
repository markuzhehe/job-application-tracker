"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          fontFamily: "system-ui, sans-serif",
          background: "#f3f5f8",
          color: "#152033",
        }}
      >
        <div
          style={{
            width: "min(420px, 100%)",
            background: "#fff",
            border: "1px solid #d7dee8",
            borderRadius: 14,
            padding: "1.5rem",
          }}
        >
          <h1 style={{ marginTop: 0 }}>Application error</h1>
          <p style={{ color: "#5b677a" }}>
            A critical error occurred. Stack traces and secrets are not shown
            here.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              border: 0,
              borderRadius: 8,
              padding: "0.55rem 0.95rem",
              background: "#1f6feb",
              color: "#fff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
