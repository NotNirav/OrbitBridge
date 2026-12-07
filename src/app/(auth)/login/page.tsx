"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, ArrowRight, Sparkles } from "lucide-react";
import { BRAND } from "@/config/brand";
import { DEMO_PERSONAS } from "@/lib/data/seed-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function LoginPage() {
  const router = useRouter();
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
    await fetch("/api/auth/persona", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ personaId }),
    });
    router.push(href);
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center p-6">
      <div className="w-full max-w-4xl grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="h-5 w-5 text-[var(--accent-primary)]" />
              <span className="font-bold text-lg">{BRAND.name}</span>
              <Badge variant="observed">Hybrid Auth</Badge>
            </div>
            <CardTitle>Sign in to your workspace</CardTitle>
            <CardDescription>
              Uses live Supabase Auth when configured, with seamless multi-tenant demo fallback.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink-secondary)]">
                  Institutional or Industry Email
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink-secondary)]">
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
                <p className="text-xs text-[var(--status-danger)] bg-[var(--status-danger-bg)] p-2.5 rounded-md border border-[var(--status-danger-border)]">
                  {error}
                </p>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
            <p className="mt-4 text-xs text-[var(--ink-muted)] text-center">
              New to {BRAND.name}?{" "}
              <Link href="/signup" className="text-[var(--accent-primary)] font-medium hover:underline">
                Create an account
              </Link>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--accent-indigo)]" />
              <CardTitle>1-Click Judge Persona Gateway</CardTitle>
            </div>
            <CardDescription>
              Jump directly into isolated College & Industry tenants with pre-seeded live data.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {DEMO_PERSONAS.map((persona) => (
              <button
                key={persona.id}
                type="button"
                disabled={loading}
                onClick={() => handlePersonaSwitch(persona.id, persona.landingHref)}
                className="w-full text-left p-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[var(--ink-primary)]">
                    {persona.label}
                  </span>
                  <Badge variant="secondary">{persona.role}</Badge>
                </div>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">{persona.subtitle}</p>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
