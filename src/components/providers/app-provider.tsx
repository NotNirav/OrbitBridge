"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import type { DemoPersona } from "@/lib/data/seed-data";
import type {
  AcademicSubmission,
  AgentProposal,
  AuditLogEntry,
  AutomationWorkflow,
  BountySubmission,
  CampusEvent,
  CampusResource,
  CampusTarget,
  CodeDefenseSession,
  ConsentRecord,
  DriveApplication,
  EligibilityAppeal,
  EligibilityRuleVersion,
  HelpdeskTicket,
  HirerNote,
  HiringTactic,
  IndustryBounty,
  IndustryTarget,
  InventoryAsset,
  MockDriveAttempt,
  MockQuestion,
  OpsMetricsSnapshot,
  OutreachCampaign,
  PlacementDrive,
  Profile,
  RecruiterCrmNote,
  ResourceBooking,
  SkillEvidence,
  SkillTaxonomyItem,
  StudentRoadmapProgress,
  StudentSkill,
  Tenant,
  WorkflowRunLog,
} from "@/lib/engines/types";

export interface WorkspacePayload {
  session: {
    mode: "supabase" | "demo_persona";
    personaId: string;
    profile: Profile;
    tenant: Tenant;
  };
  personas: DemoPersona[];
  workspace: {
    tenant: Tenant;
    profile: Profile;
    tenants: Tenant[];
    skillTaxonomy: SkillTaxonomyItem[];
    students: Profile[];
    studentSkills: StudentSkill[];
    skillEvidence: SkillEvidence[];
    codeDefenseSessions: CodeDefenseSession[];
    campusResources: CampusResource[];
    campusEvents: CampusEvent[];
    resourceBookings: ResourceBooking[];
    helpdeskTickets: HelpdeskTicket[];
    academicSubmissions: AcademicSubmission[];
    inventoryAssets: InventoryAsset[];
    opsMetrics: OpsMetricsSnapshot[];
    workflows: AutomationWorkflow[];
    workflowRuns: WorkflowRunLog[];
    bounties: IndustryBounty[];
    bountySubmissions: BountySubmission[];
    drives: PlacementDrive[];
    ruleVersions: EligibilityRuleVersion[];
    driveApplications: DriveApplication[];
    appeals: EligibilityAppeal[];
    mockQuestions: MockQuestion[];
    mockAttempts: MockDriveAttempt[];
    agentProposals: AgentProposal[];
    outreachCampaigns: OutreachCampaign[];
    consentRecords: ConsentRecord[];
    auditLog: AuditLogEntry[];
    roadmapProgress: StudentRoadmapProgress | null;
    industryTargets: IndustryTarget[];
    hiringTactics: HiringTactic[];
    hirerNotes: HirerNote[];
    campusTargets: CampusTarget[];
    recruiterCrmNotes: RecruiterCrmNote[];
  };
}

interface ToastItem {
  id: string;
  message: string;
  tone: "success" | "error" | "info";
}

interface AppContextValue {
  data: WorkspacePayload | null;
  loading: boolean;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  refresh: () => Promise<void>;
  switchPersona: (personaId: string, redirectHref?: string) => Promise<void>;
  notify: (message: string, tone?: ToastItem["tone"]) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [data, setData] = useState<WorkspacePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [commandOpen, setCommandOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback(
    (message: string, tone: ToastItem["tone"] = "info") => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { id, message, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/workspace", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as WorkspacePayload;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCommandOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const switchPersona = useCallback(
    async (personaId: string, redirectHref?: string) => {
      const res = await fetch("/api/auth/persona", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ personaId }),
      });
      if (res.ok) {
        const json = await res.json();
        await refresh();
        notify(`Switched active workspace to ${json.persona.label}`, "success");
        const target = redirectHref ?? json.persona.landingHref;
        if (target) {
          router.push(target);
        }
      }
    },
    [notify, refresh, router]
  );

  return (
    <AppContext.Provider
      value={{
        data,
        loading,
        commandOpen,
        setCommandOpen,
        refresh,
        switchPersona,
        notify,
      }}
    >
      {children}
      {/* Floating accessible toast stack */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="no-print fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.tone === "error" ? "alert" : "status"}
            className={`rounded-[var(--radius-md)] border px-4 py-2.5 text-xs font-medium shadow-[var(--shadow-md)] ${
              t.tone === "success"
                ? "bg-[var(--status-verified-bg)] border-[var(--status-verified-border)] text-[var(--status-verified)]"
                : t.tone === "error"
                  ? "bg-[var(--status-danger-bg)] border-[var(--status-danger-border)] text-[var(--status-danger)]"
                  : "bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--ink-primary)]"
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useAppWorkspace() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppWorkspace must be used inside <AppProvider>");
  }
  return ctx;
}
