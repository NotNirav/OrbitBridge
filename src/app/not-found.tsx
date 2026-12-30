import Link from "next/link";
import { Compass, Home, QrCode } from "lucide-react";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] px-6 py-16 text-[var(--ink-primary)]"
    >
      <div className="max-w-md w-full rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 shadow-[var(--shadow-sm)] text-center space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-primary)]">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-muted)]">
            404 · Page Not Found
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            This route does not exist
          </h1>
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
            The campus workspace or skill passport you requested could not be found. Jump back to the homepage or view a sample public passport.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-primary-hover)] transition-colors"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            OrbitBridge Home
          </Link>
          <Link
            href="/passport/aarav-sharma"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <QrCode className="h-4 w-4" aria-hidden="true" />
            Sample Passport
          </Link>
        </div>
      </div>
    </main>
  );
}
