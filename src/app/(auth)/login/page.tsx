"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { BRAND } from "@/config/brand";
import { DEMO_PERSONAS } from "@/lib/data/seed-data";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { BrandMark } from "@/components/layout/brand-mark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
  const { refresh, switchPersona } = useAppWorkspace();
  const [email, setEmail] = useState("aarav-sharma@apextech.edu");
  const [password, setPassword] = useState("OrbitBridge2026!");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Login failed");
        return;
      }
      await refresh();
      router.push(data.landingHref ?? "/student");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  async function handlePersonaSwitch(personaId: string, href: string) {
    setLoading(true);
    try {
      await switchPersona(personaId, href);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] flex flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" aria-label="OrbitBridge Home">
          <BrandMark size="lg" />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to overview</span>
        </Link>
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1 flex items-center justify-center px-6 pb-16 pt-4 outline-none">
        <div className="w-full max-w-5xl grid gap-10 lg:grid-cols-12 items-start">
          {/* Sign-in Form */}
          <div className="lg:col-span-5 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-white p-7 sm:p-8 shadow-[var(--shadow-xs)] space-y-6">
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl font-semibold tracking-[-0.03em]">
                Sign in to your workspace
              </h1>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                Uses Supabase Auth when configured, with multi-tenant demo credentials ready below.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[var(--ink-secondary)]">
                  Institutional or industry email
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[var(--ink-secondary)]">
                  Password
                </label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              {error && (
                <p className="text-sm text-[var(--status-danger)] bg-[var(--status-danger-bg)] p-3 rounded-[var(--radius-md)] border border-[var(--status-danger-border)]">
                  {error}
                </p>
              )}
              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? "Signing in..." : "Sign in"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <p className="text-sm text-[var(--ink-muted)] text-center pt-1">
              New to {BRAND.name}?{" "}
              <Link
                href="/signup"
                className="text-[var(--ink-primary)] font-semibold hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>

          {/* 1-Click Persona Directory */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl font-semibold tracking-[-0.03em]">
                Jump directly into a live tenant
              </h2>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                Explore pre-seeded campus and industry workspaces with strict tenant isolation.
              </p>
            </div>

            <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-white divide-y divide-[var(--border-subtle)] overflow-hidden shadow-[var(--shadow-xs)]">
              {DEMO_PERSONAS.map((persona) => (
                <button
                  key={persona.id}
                  type="button"
                  disabled={loading}
                  onClick={() => handlePersonaSwitch(persona.id, persona.landingHref)}
                  className="group w-full text-left px-5 py-4 flex items-center justify-between gap-4 transition-colors duration-150 hover:bg-[var(--bg-canvas)] cursor-pointer disabled:opacity-50"
                >
                  <div className="space-y-0.5">
                    <p className="font-display text-sm font-semibold text-[var(--ink-primary)]">
                      {persona.label}
                    </p>
                    <p className="text-sm text-[var(--ink-muted)]">
                      {persona.subtitle}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink-primary)]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
