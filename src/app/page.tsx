import { BRAND } from "@/config/brand";

export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <div className="max-w-xl text-center space-y-3">
        <h1 className="text-3xl font-bold">{BRAND.name}</h1>
        <p className="text-sm text-[var(--ink-muted)]">{BRAND.tagline}</p>
      </div>
    </main>
  );
}
