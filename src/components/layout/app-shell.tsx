"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Bot,
  Briefcase,
  Building2,
  CalendarDays,
  ClipboardList,
  Code2,
  Cpu,
  FileText,
  GitBranch,
  GraduationCap,
  Home,
  Lock,
  Map,
  QrCode,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Users,
  Workflow,
} from "lucide-react";
import { BRAND } from "@/config/brand";
import { cn } from "@/lib/utils";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";

type SuiteType = "student" | "admin" | "industry";

interface SuiteNavItem {
  label: string;
  href: string;
  tier: "core" | "more";
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_BY_SUITE: Record<SuiteType, SuiteNavItem[]> = {
  student: [
    { label: "Command Home", href: "/student", tier: "core", icon: GraduationCap },
    { label: "Career Roadmaps", href: "/student/roadmaps", tier: "core", icon: Map },
    { label: "Skill DNA & Vault", href: "/student/skills", tier: "core", icon: GitBranch },
    { label: "AI Code Defense", href: "/student/defense", tier: "core", icon: Code2 },
    { label: "AI Mock Drive", href: "/student/mock-drive", tier: "core", icon: Terminal },
    { label: "Dynamic Resume", href: "/student/resume", tier: "core", icon: FileText },
    { label: "Academic Copilot", href: "/student/academics", tier: "more", icon: BookOpen },
    { label: "Campus & Rooms", href: "/student/campus", tier: "more", icon: CalendarDays },
    { label: "Micro-Bounties", href: "/student/bounties", tier: "more", icon: Sparkles },
    { label: "Drives & Appeals", href: "/student/drives", tier: "more", icon: Briefcase },
    { label: "DPDP Privacy", href: "/student/privacy", tier: "more", icon: Lock },
  ],
  admin: [
    { label: "T&P Dashboard & CRM", href: "/admin", tier: "core", icon: Building2 },
    { label: "What-If Simulator", href: "/admin/simulator", tier: "core", icon: SlidersHorizontal },
    { label: "Agent Control Room", href: "/admin/agents", tier: "core", icon: Bot },
    { label: "Campus Ops & Drives", href: "/admin/campus-ops", tier: "more", icon: CalendarDays },
    { label: "Governance & NAAC", href: "/admin/governance", tier: "more", icon: ShieldCheck },
  ],
  industry: [
    { label: "Ops & Inventory", href: "/industry", tier: "core", icon: Cpu },
    { label: "Workflow Studio", href: "/industry/workflows", tier: "core", icon: Workflow },
    { label: "Hiring Playbook", href: "/industry/playbook", tier: "core", icon: ClipboardList },
    { label: "Verified Talent", href: "/industry/talent", tier: "core", icon: Users },
    { label: "Micro-Bounties", href: "/industry/bounties", tier: "more", icon: Sparkles },
  ],
};

export function AppShell({
  suite,
  title,
  subtitle,
  children,
}: {
  suite: SuiteType;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data, setCommandOpen, switchPersona } = useAppWorkspace();

  const navItems = NAV_BY_SUITE[suite];
  const activeTenant = data?.session.tenant;
  const activeProfile = data?.session.profile;
  const passportHandle =
    activeProfile?.role === "student" ? activeProfile.handle : "aarav-sharma";

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)]">
      {/* Persistent Left Sidebar */}
      <aside className="no-print hidden lg:flex w-64 shrink-0 flex-col bg-[var(--bg-sidebar)] text-[var(--ink-sidebar)] border-r border-[var(--border-sidebar)]">
        <div className="p-4 border-b border-[var(--border-sidebar)]">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--accent-primary)] text-white font-bold text-sm">
              OB
            </div>
            <div>
              <p className="text-sm font-bold text-white leading-none">
                {BRAND.name}
              </p>
              <p className="text-[11px] text-[var(--ink-sidebar-muted)] mt-0.5">
                {suite === "student"
                  ? "Student & Academic OS"
                  : suite === "admin"
                    ? "Campus & T&P Center"
                    : "Industry Operations OS"}
              </p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-4">
          {(["core", "more"] as const).map((tier) => {
            const items = navItems.filter((item) => item.tier === tier);
            if (items.length === 0) return null;
            return (
              <div key={tier} className="space-y-1">
                <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-sidebar-muted)]">
                  {tier === "core" ? "Core Highlights" : "More Tools"}
                </p>
                {items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2 text-xs font-medium transition-colors",
                        active
                          ? "bg-[var(--bg-sidebar-active)] text-white"
                          : "text-[var(--ink-sidebar)] hover:bg-[var(--bg-sidebar-hover)] hover:text-white"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[var(--border-sidebar)] space-y-2">
          <Link
            href={`/passport/${passportHandle}`}
            className="flex items-center gap-2 rounded-[var(--radius-md)] bg-[var(--bg-sidebar-hover)] px-3 py-2 text-xs text-white hover:opacity-90"
          >
            <QrCode className="h-3.5 w-3.5 text-emerald-400" />
            <span>Public Skill Passport</span>
          </Link>
          <div className="flex items-center justify-between text-[11px] text-[var(--ink-sidebar-muted)] px-1">
            <Link href="/student" className="hover:text-white">Student</Link>
            <span>·</span>
            <Link href="/admin" className="hover:text-white">Admin</Link>
            <span>·</span>
            <Link href="/industry" className="hover:text-white">Industry</Link>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Header */}
        <header className="no-print sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-5 py-3 backdrop-blur-sm">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              aria-label="Back to OrbitBridge Gateway"
              className="lg:hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-1.5 text-[var(--ink-secondary)]"
            >
              <Home className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base font-semibold text-[var(--ink-primary)] truncate">
                  {title}
                </h1>
                {activeTenant && (
                  <Badge variant="observed">{activeTenant.name}</Badge>
                )}
              </div>
              {subtitle && (
                <p className="text-xs text-[var(--ink-muted)] truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCommandOpen(true)}
              className="gap-2 text-xs text-[var(--ink-muted)]"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search Ecosystem...</span>
              <kbd className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-mono">
                Ctrl+K
              </kbd>
            </Button>

            {data?.personas && (
              <div className="w-56">
                <Select
                  aria-label="Switch active demo persona"
                  value={data.session.personaId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    const found = data.personas.find((p) => p.id === nextId);
                    switchPersona(nextId, found?.landingHref);
                  }}
                  className="h-8 text-xs"
                >
                  {data.personas.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </Select>
              </div>
            )}
          </div>
        </header>

        {/* Mobile Quick Nav Strip */}
        <div className="no-print lg:hidden flex items-center gap-1.5 overflow-x-auto border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "shrink-0 rounded-full px-3 py-1 text-xs font-medium",
                pathname === item.href
                  ? "bg-[var(--accent-primary)] text-white"
                  : "bg-[var(--bg-subtle)] text-[var(--ink-secondary)]"
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <main className="flex-1 p-5 lg:p-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
