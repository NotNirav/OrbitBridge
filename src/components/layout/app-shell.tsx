"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Bot,
  Briefcase,
  Building2,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Code2,
  Cpu,
  ExternalLink,
  FileText,
  GitBranch,
  GraduationCap,
  Layers,
  Lock,
  Map,
  QrCode,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Terminal,
  Users,
  Workflow,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { BrandMark } from "@/components/layout/brand-mark";
import { Select } from "@/components/ui/select";

type SuiteType = "student" | "admin" | "industry";

interface SuiteNavItem {
  label: string;
  shortLabel: string;
  href: string;
  tier: "primary" | "more";
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_BY_SUITE: Record<SuiteType, SuiteNavItem[]> = {
  student: [
    { label: "Overview", shortLabel: "Overview", href: "/student", tier: "primary", icon: GraduationCap },
    { label: "Roadmaps", shortLabel: "Roadmaps", href: "/student/roadmaps", tier: "primary", icon: Map },
    { label: "Skill DNA", shortLabel: "Skills", href: "/student/skills", tier: "primary", icon: GitBranch },
    { label: "Code Defense", shortLabel: "Defense", href: "/student/defense", tier: "primary", icon: Code2 },
    { label: "Mock Drive", shortLabel: "Mock Drive", href: "/student/mock-drive", tier: "primary", icon: Terminal },
    { label: "Dynamic Resume", shortLabel: "Resume", href: "/student/resume", tier: "primary", icon: FileText },
    { label: "Academic Copilot", shortLabel: "Academics", href: "/student/academics", tier: "more", icon: BookOpen },
    { label: "Campus & Rooms", shortLabel: "Campus", href: "/student/campus", tier: "more", icon: CalendarDays },
    { label: "Micro-Bounties", shortLabel: "Bounties", href: "/student/bounties", tier: "more", icon: Layers },
    { label: "Drives & Appeals", shortLabel: "Drives", href: "/student/drives", tier: "more", icon: Briefcase },
    { label: "DPDP Privacy", shortLabel: "Privacy", href: "/student/privacy", tier: "more", icon: Lock },
  ],
  admin: [
    { label: "Overview", shortLabel: "Overview", href: "/admin", tier: "primary", icon: Building2 },
    { label: "Fairness Simulator", shortLabel: "Fairness Sim", href: "/admin/simulator", tier: "primary", icon: SlidersHorizontal },
    { label: "AI Agents", shortLabel: "AI Agents", href: "/admin/agents", tier: "primary", icon: Bot },
    { label: "Campus Ops & Drives", shortLabel: "Campus Ops", href: "/admin/campus-ops", tier: "primary", icon: CalendarDays },
    { label: "Governance & NAAC", shortLabel: "Governance", href: "/admin/governance", tier: "primary", icon: ShieldCheck },
  ],
  industry: [
    { label: "Overview", shortLabel: "Overview", href: "/industry", tier: "primary", icon: Cpu },
    { label: "Workflow Studio", shortLabel: "Workflows", href: "/industry/workflows", tier: "primary", icon: Workflow },
    { label: "Hiring Playbook", shortLabel: "Playbook", href: "/industry/playbook", tier: "primary", icon: ClipboardList },
    { label: "Verified Talent", shortLabel: "Talent", href: "/industry/talent", tier: "primary", icon: Users },
    { label: "Micro-Bounties", shortLabel: "Bounties", href: "/industry/bounties", tier: "primary", icon: Layers },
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
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const navItems = NAV_BY_SUITE[suite];
  const primaryItems = navItems.filter((item) => item.tier === "primary");
  const moreItems = navItems.filter((item) => item.tier === "more");
  const isMoreActive = moreItems.some((item) => pathname === item.href);

  const activeTenant = data?.session.tenant;
  const activeProfile = data?.session.profile;
  const passportHandle =
    activeProfile?.role === "student" ? activeProfile.handle : "aarav-sharma";

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[var(--accent-primary)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-md"
      >
        Skip to main content
      </a>
      {/* Zentra-Inspired Clean Top Navigation Bar */}
      <header className="no-print sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 lg:px-8 h-[70px]">
          {/* Brand + Desktop Horizontal Nav */}
          <div className="flex items-center gap-6 lg:gap-8 min-w-0">
            <Link href="/" className="shrink-0" aria-label="OrbitBridge Home">
              <BrandMark size="md" />
            </Link>

            <nav
              aria-label="Workspace navigation"
              className="hidden lg:flex items-center gap-1"
            >
              {primaryItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "whitespace-nowrap rounded-[12px] px-3.5 py-2 text-sm font-medium transition-[background-color,color] duration-150",
                      active
                        ? "bg-[#1a1b20] text-white shadow-[0_6px_16px_-6px_rgba(20,21,26,0.35)]"
                        : "text-[var(--ink-secondary)] hover:bg-white hover:text-[var(--ink-primary)]"
                    )}
                  >
                    {item.shortLabel}
                  </Link>
                );
              })}

              {moreItems.length > 0 && (
                <div className="relative" ref={moreRef}>
                  <button
                    type="button"
                    onClick={() => setMoreOpen((v) => !v)}
                    aria-expanded={moreOpen}
                    className={cn(
                      "inline-flex items-center gap-1.5 whitespace-nowrap rounded-[12px] px-3.5 py-2 text-sm font-medium transition-[background-color,color] duration-150 cursor-pointer",
                      isMoreActive || moreOpen
                        ? "bg-[#1a1b20] text-white"
                        : "text-[var(--ink-secondary)] hover:bg-white hover:text-[var(--ink-primary)]"
                    )}
                  >
                    <span>More tools</span>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform duration-150",
                        moreOpen && "rotate-180"
                      )}
                    />
                  </button>

                  {moreOpen && (
                    <div className="absolute left-0 top-full mt-2 w-60 rounded-[20px] border border-[var(--border-subtle)] bg-white p-2 shadow-[var(--shadow-md)] z-50">
                      {moreItems.map((item) => {
                        const Icon = item.icon;
                        const active = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            onClick={() => setMoreOpen(false)}
                            className={cn(
                              "flex items-center gap-2.5 rounded-[12px] px-3 py-2.5 text-sm font-medium transition-colors duration-150",
                              active
                                ? "bg-[#1a1b20] text-white"
                                : "text-[var(--ink-secondary)] hover:bg-[var(--bg-canvas)] hover:text-[var(--ink-primary)]"
                            )}
                          >
                            <Icon className="h-4 w-4 shrink-0 opacity-80" />
                            <span>{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </nav>
          </div>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Open command search"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-white px-3.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] shadow-[var(--shadow-xs)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden md:inline rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--ink-muted)]">
                Ctrl+K
              </kbd>
            </button>

            {data?.personas && (
              <div className="w-36 sm:w-56 xl:w-64">
                <Select
                  aria-label="Switch active workspace persona"
                  value={data.session.personaId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    const found = data.personas.find((p) => p.id === nextId);
                    switchPersona(nextId, found?.landingHref);
                  }}
                  className="h-9 rounded-full border-[var(--border-subtle)] bg-white pr-7 text-xs font-medium shadow-[var(--shadow-xs)] truncate whitespace-nowrap"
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
        </div>

        {/* Mobile Horizontal Pill Strip */}
        <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto border-t border-[var(--border-subtle)] bg-white/80 px-5 py-2.5">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-150",
                  active
                    ? "bg-[#1a1b20] text-white"
                    : "bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </header>

      {/* Page Title & Context Strip (Zentra "Overview + Quick Pill Controls" style) */}
      <div className="mx-auto w-full max-w-[1440px] px-5 lg:px-8 pt-6 pb-2">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <h1 className="font-display text-2xl sm:text-[2.15rem] font-semibold tracking-[-0.035em] leading-tight text-[var(--ink-primary)]">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-[var(--ink-muted)] max-w-3xl leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {/* Right Context Pill: Active Tenant + Public Passport */}
          <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
            {activeTenant && (
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-white px-3.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] shadow-[var(--shadow-xs)] whitespace-nowrap">
                <span className="h-2 w-2 rounded-full bg-[var(--status-verified)]" />
                <span>{activeTenant.name}</span>
              </div>
            )}
            <Link
              href={`/passport/${passportHandle}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-white px-3.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] shadow-[var(--shadow-xs)] transition-colors duration-150 hover:bg-[var(--bg-subtle)] whitespace-nowrap"
            >
              <QrCode className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
              <span>Public Passport</span>
              <ExternalLink className="h-3 w-3 text-[var(--ink-muted)]" />
            </Link>
          </div>
        </div>
      </div>

      {/* Main Workspace Canvas */}
      <main id="main-content" tabIndex={-1} className="flex-1 mx-auto w-full max-w-[1440px] px-5 lg:px-8 py-5 pb-12 outline-none">
        {children}
      </main>
    </div>
  );
}
