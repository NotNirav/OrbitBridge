"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { BrandMark } from "@/components/layout/brand-mark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export default function SignupPage() {
  const router = useRouter();
  const { refresh } = useAppWorkspace();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("OrbitBridge2026!");
  const [role, setRole] = useState<"student" | "tp_officer" | "industry_admin">("student");
  const [tenantId, setTenantId] = useState("tenant-apex");
  const [branch, setBranch] = useState("CSE");
  const [githubUsername, setGithubUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          password,
          role,
          tenantId,
          branch: role === "student" ? branch : undefined,
          githubUsername: githubUsername || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Signup failed");
        return;
      }
      await refresh();
      router.push(data.landingHref ?? "/student");
      router.refresh();
    } catch {
      setError("Network error during signup.");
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
        <div className="w-full max-w-lg rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-white p-7 sm:p-8 shadow-[var(--shadow-xs)] space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-semibold tracking-[-0.03em]">
              Create your account
            </h1>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              Join as a Student, Campus T&amp;P Officer, or Industry Operator under strict multi-tenant isolation.
            </p>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[var(--ink-secondary)]">
                  Full name
                </label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Riya Nair"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[var(--ink-secondary)]">
                  Email
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="riya@apextech.edu"
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[var(--ink-secondary)]">
                  Role
                </label>
                <Select
                  value={role}
                  onChange={(e) => {
                    const nextRole = e.target.value as "student" | "tp_officer" | "industry_admin";
                    setRole(nextRole);
                    if (nextRole === "industry_admin") setTenantId("tenant-nexus");
                    else setTenantId("tenant-apex");
                  }}
                >
                  <option value="student">Student</option>
                  <option value="tp_officer">Campus / T&amp;P Admin</option>
                  <option value="industry_admin">Industry Operator / Recruiter</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[var(--ink-secondary)]">
                  Organization tenant
                </label>
                <Select value={tenantId} onChange={(e) => setTenantId(e.target.value)}>
                  {role === "industry_admin" ? (
                    <>
                      <option value="tenant-nexus">Nexus Cloud Systems</option>
                      <option value="tenant-fingrid">FinGrid Analytics</option>
                      <option value="tenant-aeroforge">AeroForge Manufacturing</option>
                      <option value="tenant-mednova">MedNova Labs</option>
                    </>
                  ) : (
                    <>
                      <option value="tenant-apex">Apex Institute of Technology</option>
                      <option value="tenant-horizon">Horizon University</option>
                    </>
                  )}
                </Select>
              </div>
            </div>

            {role === "student" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[var(--ink-secondary)]">
                    Branch or discipline
                  </label>
                  <Select value={branch} onChange={(e) => setBranch(e.target.value)}>
                    <option value="CSE">CSE</option>
                    <option value="ECE">ECE</option>
                    <option value="Mechanical">Mechanical</option>
                    <option value="Biotech">Biotech</option>
                    <option value="Business">Business</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[var(--ink-secondary)]">
                    GitHub username (optional)
                  </label>
                  <Input
                    value={githubUsername}
                    onChange={(e) => setGithubUsername(e.target.value)}
                    placeholder="e.g. vercel"
                  />
                </div>
              </div>
            )}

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
              {loading ? "Creating account..." : "Create account and enter workspace"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="text-sm text-[var(--ink-muted)] text-center pt-1">
            Already registered?{" "}
            <Link
              href="/login"
              className="text-[var(--ink-primary)] font-semibold hover:underline"
            >
              Sign in or pick a demo persona
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
