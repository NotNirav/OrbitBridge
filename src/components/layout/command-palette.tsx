"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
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
import { useAppWorkspace } from "@/components/providers/app-provider";

const ROUTE_ITEMS = [
  { group: "Student & Academic OS", label: "Student Command Home", href: "/student", icon: GraduationCap },
  { group: "Student & Academic OS", label: "Interactive Career Roadmaps", href: "/student/roadmaps", icon: Map },
  { group: "Student & Academic OS", label: "Skill DNA & GitHub / Non-CS Vault", href: "/student/skills", icon: GitBranch },
  { group: "Student & Academic OS", label: "AI Code Defense Verifier", href: "/student/defense", icon: Code2 },
  { group: "Student & Academic OS", label: "Academic Hub & Study Copilot", href: "/student/academics", icon: BookOpen },
  { group: "Student & Academic OS", label: "Campus Events, Room Booking & Helpdesk", href: "/student/campus", icon: CalendarDays },
  { group: "Student & Academic OS", label: "3-Round AI Mock Drive & Learning Path", href: "/student/mock-drive", icon: Terminal },
  { group: "Student & Academic OS", label: "Industry Micro-Bounties", href: "/student/bounties", icon: Layers },
  { group: "Student & Academic OS", label: "Placement Drives & Appeals", href: "/student/drives", icon: Briefcase },
  { group: "Student & Academic OS", label: "Dynamic Tailored Resume", href: "/student/resume", icon: FileText },
  { group: "Student & Academic OS", label: "DPDP Privacy & Consent Vault", href: "/student/privacy", icon: Lock },
  { group: "Campus & T&P Command Center", label: "T&P Executive Dashboard & Heatmap", href: "/admin", icon: Building2 },
  { group: "Campus & T&P Command Center", label: "Digital Twin What-If & Fairness Simulator", href: "/admin/simulator", icon: SlidersHorizontal },
  { group: "Campus & T&P Command Center", label: "Campus Ops, Master Calendar & Appeals", href: "/admin/campus-ops", icon: CalendarDays },
  { group: "Campus & T&P Command Center", label: "Autonomous Agent Control Room", href: "/admin/agents", icon: Bot },
  { group: "Campus & T&P Command Center", label: "NAAC/NIRF Export & Security Integrity Audit", href: "/admin/governance", icon: ShieldCheck },
  { group: "Industry Operations & Hiring OS", label: "Industry Ops & Inventory Intelligence", href: "/industry", icon: Cpu },
  { group: "Industry Operations & Hiring OS", label: "Visual Workflow Automation Studio", href: "/industry/workflows", icon: Workflow },
  { group: "Industry Operations & Hiring OS", label: "Industry Hiring Playbook, Targets & Notes", href: "/industry/playbook", icon: ClipboardList },
  { group: "Industry Operations & Hiring OS", label: "R&D Micro-Bounties & Sprint Review", href: "/industry/bounties", icon: Layers },
  { group: "Industry Operations & Hiring OS", label: "Explainable Verified Talent Discovery", href: "/industry/talent", icon: Users },
  { group: "Public Layer", label: "Public Verified Skill Passport (Aarav)", href: "/passport/aarav-sharma", icon: QrCode },
  { group: "Public Layer", label: "Public Verified Skill Passport (Meera - Non-CS)", href: "/passport/meera-nair", icon: QrCode },
];

export function CommandPalette() {
  const router = useRouter();
  const { data, commandOpen, setCommandOpen, switchPersona } = useAppWorkspace();

  if (!commandOpen) return null;

  const navigate = (href: string) => {
    setCommandOpen(false);
    router.push(href);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="OrbitBridge Global Command Palette"
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/45 pt-20 p-4 backdrop-blur-xs"
      onClick={() => setCommandOpen(false)}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)]"
        onClick={(e) => e.stopPropagation()}
      >
        <Command label="OrbitBridge Global Command Palette">
          <div className="flex items-center border-b border-[var(--border-subtle)] px-4">
            <Search className="mr-2.5 h-4 w-4 text-[var(--ink-muted)]" aria-hidden="true" />
            <Command.Input
              autoFocus
              aria-label="Search workspaces, personas, bounties, and passports"
              placeholder="Jump to any workspace, persona, bounty, drive, or student passport..."
              className="flex h-12 w-full bg-transparent text-sm text-[var(--ink-primary)] outline-none placeholder:text-[var(--ink-muted)]"
            />
            <button
              type="button"
              aria-label="Close command palette"
              onClick={() => setCommandOpen(false)}
              className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              Esc
            </button>
          </div>
          <Command.List className="max-h-96 overflow-y-auto p-2.5">
            <Command.Empty className="py-8 text-center text-sm text-[var(--ink-muted)]">
              No matching OrbitBridge command found.
            </Command.Empty>

            <Command.Group
              heading="Workspaces and tools"
              className="px-2 py-1.5 text-xs font-medium text-[var(--ink-muted)]"
            >
              {ROUTE_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <Command.Item
                    key={item.href}
                    value={`${item.group} ${item.label} ${item.href}`}
                    onSelect={() => navigate(item.href)}
                    className="flex cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-3 py-2.5 text-sm text-[var(--ink-primary)] aria-selected:bg-[var(--bg-subtle)]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-[var(--ink-muted)]" />
                      <span>{item.label}</span>
                    </span>
                    <span className="text-xs text-[var(--ink-muted)]">
                      {item.group}
                    </span>
                  </Command.Item>
                );
              })}
            </Command.Group>

            {data?.personas && (
              <Command.Group
                heading="Switch persona and tenant"
                className="mt-2 px-2 py-1.5 text-xs font-medium text-[var(--ink-muted)]"
              >
                {data.personas.map((persona) => (
                  <Command.Item
                    key={persona.id}
                    value={`switch persona ${persona.label} ${persona.subtitle}`}
                    onSelect={() => {
                      setCommandOpen(false);
                      switchPersona(persona.id, persona.landingHref);
                    }}
                    className="flex cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-3 py-2.5 text-sm text-[var(--ink-primary)] aria-selected:bg-[var(--bg-subtle)]"
                  >
                    <span className="font-medium">{persona.label}</span>
                    <span className="text-xs text-[var(--ink-muted)]">
                      {persona.subtitle}
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {data?.workspace.bounties && (
              <Command.Group
                heading="Active industry micro-bounties"
                className="mt-2 px-2 py-1.5 text-xs font-medium text-[var(--ink-muted)]"
              >
                {data.workspace.bounties.map((b) => (
                  <Command.Item
                    key={b.id}
                    value={`bounty ${b.title} ${b.industryName}`}
                    onSelect={() => navigate("/student/bounties")}
                    className="flex cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-3 py-2.5 text-sm text-[var(--ink-primary)] aria-selected:bg-[var(--bg-subtle)]"
                  >
                    <span>{b.title}</span>
                    <span className="text-xs text-[var(--ink-muted)]">
                      {b.industryName}
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
