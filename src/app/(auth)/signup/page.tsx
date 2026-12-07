"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { BRAND } from "@/config/brand";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export default function SignupPage() {
  const router = useRouter();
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
      router.push(data.landingHref ?? "/student");
      router.refresh();
    } catch {
      setError("Network error during signup.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center p-6">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="h-5 w-5 text-[var(--accent-primary)]" />
            <span className="font-bold text-lg">{BRAND.name}</span>
          </div>
          <CardTitle>Create Ecosystem Account</CardTitle>
          <CardDescription>
            Join as a Student, Campus T&P Officer, or Industry Operator under strict multi-tenant RLS isolation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink-secondary)]">Full Name</label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Riya Nair"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink-secondary)]">Email</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="riya@apextech.edu"
                  required
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink-secondary)]">Role</label>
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
                  <option value="tp_officer">Campus / T&P Admin</option>
                  <option value="industry_admin">Industry Operator / Recruiter</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[var(--ink-secondary)]">Organization Tenant</label>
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
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--ink-secondary)]">Branch / Discipline</label>
                  <Select value={branch} onChange={(e) => setBranch(e.target.value)}>
                    <option value="CSE">CSE</option>
                    <option value="ECE">ECE</option>
                    <option value="Mechanical">Mechanical</option>
                    <option value="Biotech">Biotech</option>
                    <option value="Business">Business</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[var(--ink-secondary)]">GitHub Username (Optional)</label>
                  <Input
                    value={githubUsername}
                    onChange={(e) => setGithubUsername(e.target.value)}
                    placeholder="e.g. vercel"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--ink-secondary)]">Password</label>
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
              {loading ? "Creating account..." : "Create Account & Enter Workspace"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
          <p className="mt-4 text-xs text-[var(--ink-muted)] text-center">
            Already registered?{" "}
            <Link href="/login" className="text-[var(--accent-primary)] font-medium hover:underline">
              Sign in or pick a demo persona
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
