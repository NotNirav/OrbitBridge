import type {
  RoadmapNodeStatus,
  StudentRoadmapProgress,
  StudentSkill,
} from "./types";

export interface RoadmapResourceLink {
  label: string;
  url: string;
  source: string;
}

export interface RoadmapNodeDef {
  id: string;
  title: string;
  phase: "Foundations" | "Core Craft" | "Production & Proof";
  description: string;
  prerequisites: string[];
  position: { x: number; y: number };
  linkedSkillId?: string;
  proveHref: string;
  proveLabel: string;
  resources: RoadmapResourceLink[];
}

export interface RoadmapTrackDef {
  id: string;
  title: string;
  badge: string;
  sourceTag: string;
  summary: string;
  nodes: RoadmapNodeDef[];
}

export interface ResolvedRoadmapNode extends RoadmapNodeDef {
  status: RoadmapNodeStatus;
  autoVerified: boolean;
  userNote: string;
}

export interface ResolvedRoadmapTrack {
  track: RoadmapTrackDef;
  nodes: ResolvedRoadmapNode[];
  edges: Array<{ id: string; source: string; target: string; animated: boolean }>;
  stats: {
    totalNodes: number;
    completedOrVerifiedCount: number;
    verifiedCount: number;
    inProgressCount: number;
    completionPct: number;
    nextRecommendedNode: ResolvedRoadmapNode | null;
  };
}

export const ROADMAP_CATALOG: RoadmapTrackDef[] = [
  {
    id: "backend",
    title: "Backend Developer",
    badge: "roadmap.sh/backend",
    sourceTag: "Open-Source Curriculum",
    summary:
      "Master HTTP internals, TypeScript/Node services, PostgreSQL indexing & RLS, containerized deployments, and fault-tolerant systems.",
    nodes: [
      {
        id: "be-http",
        title: "Internet, HTTP & API Semantics",
        phase: "Foundations",
        description:
          "DNS resolution, TLS handshakes, HTTP methods, idempotency keys, and status semantics.",
        prerequisites: [],
        position: { x: 40, y: 120 },
        proveHref: "/student/academics",
        proveLabel: "Practice Viva in Study Copilot",
        resources: [
          { label: "roadmap.sh: Internet & HTTP", url: "https://roadmap.sh/backend", source: "roadmap.sh" },
          { label: "MDN HTTP Overview", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP", source: "MDN" },
        ],
      },
      {
        id: "be-ts",
        title: "TypeScript & Node.js Services",
        phase: "Core Craft",
        description:
          "Strict TypeScript typing, Zod input validation, async error boundaries, and clean service modules.",
        prerequisites: ["be-http"],
        position: { x: 310, y: 45 },
        linkedSkillId: "sk-ts",
        proveHref: "/student/defense",
        proveLabel: "Defend TypeScript Repo",
        resources: [
          { label: "TypeScript Handbook", url: "https://www.typescriptlang.org/docs/handbook/intro.html", source: "TS Docs" },
          { label: "Node.js Best Practices", url: "https://github.com/goldbergyoni/nodebestpractices", source: "GitHub OSS" },
        ],
      },
      {
        id: "be-pg",
        title: "PostgreSQL, Indexing & RLS",
        phase: "Core Craft",
        description:
          "Schema normalization, EXPLAIN ANALYZE query tuning, transactions, and multi-tenant Row-Level Security.",
        prerequisites: ["be-http"],
        position: { x: 310, y: 195 },
        linkedSkillId: "sk-sql",
        proveHref: "/student/bounties",
        proveLabel: "Solve Postgres Bounty",
        resources: [
          { label: "PostgreSQL Official Tutorial", url: "https://www.postgresql.org/docs/current/tutorial.html", source: "PostgreSQL" },
          { label: "Use The Index, Luke", url: "https://use-the-index-luke.com/", source: "OSS Guide" },
        ],
      },
      {
        id: "be-sec",
        title: "AppSec, Auth & Audit Trails",
        phase: "Production & Proof",
        description:
          "JWT/session hardening, rate limiting, OWASP Top 10 mitigations, and tamper-evident audit chains.",
        prerequisites: ["be-ts", "be-pg"],
        position: { x: 590, y: 45 },
        linkedSkillId: "sk-sec",
        proveHref: "/student/skills",
        proveLabel: "Link Security Proof",
        resources: [
          { label: "OWASP API Security Top 10", url: "https://owasp.org/API-Security/", source: "OWASP" },
        ],
      },
      {
        id: "be-docker",
        title: "Docker & Cloud DevOps",
        phase: "Production & Proof",
        description:
          "Multi-stage Dockerfiles, healthchecks, structured observability, and zero-downtime CI/CD.",
        prerequisites: ["be-ts"],
        position: { x: 590, y: 195 },
        linkedSkillId: "sk-docker",
        proveHref: "/student/campus",
        proveLabel: "Cloud Hackathon Check-In",
        resources: [
          { label: "Docker Getting Started", url: "https://docs.docker.com/get-started/", source: "Docker Docs" },
        ],
      },
      {
        id: "be-sys",
        title: "Distributed Systems & Queues",
        phase: "Production & Proof",
        description:
          "Retry queues with exponential backoff, dead-letter handling, caching, and horizontal scaling.",
        prerequisites: ["be-sec", "be-docker"],
        position: { x: 870, y: 120 },
        linkedSkillId: "sk-sys",
        proveHref: "/student/mock-drive",
        proveLabel: "Run Monaco Mock Drive",
        resources: [
          { label: "roadmap.sh: System Design", url: "https://roadmap.sh/system-design", source: "roadmap.sh" },
        ],
      },
    ],
  },
  {
    id: "full-stack",
    title: "Full-Stack Web",
    badge: "roadmap.sh/full-stack",
    sourceTag: "Open-Source Curriculum",
    summary:
      "End-to-end modern web craft from accessible UI systems and React/Next.js to Postgres APIs and automated Vitest pipelines.",
    nodes: [
      {
        id: "fs-html",
        title: "Semantic HTML, CSS & A11y",
        phase: "Foundations",
        description: "WCAG AA contrast, keyboard navigation, responsive layout systems, and semantic tokens.",
        prerequisites: [],
        position: { x: 40, y: 120 },
        proveHref: "/student/academics",
        proveLabel: "Review Notes in Copilot",
        resources: [
          { label: "web.dev Learn Accessibility", url: "https://web.dev/learn/accessibility", source: "web.dev" },
        ],
      },
      {
        id: "fs-ts",
        title: "TypeScript Core & State",
        phase: "Core Craft",
        description: "Strict interfaces, discriminated unions, and pure domain logic separation.",
        prerequisites: ["fs-html"],
        position: { x: 310, y: 45 },
        linkedSkillId: "sk-ts",
        proveHref: "/student/defense",
        proveLabel: "Defend TypeScript Code",
        resources: [
          { label: "roadmap.sh/typescript", url: "https://roadmap.sh/typescript", source: "roadmap.sh" },
        ],
      },
      {
        id: "fs-react",
        title: "React & Next.js App Router",
        phase: "Core Craft",
        description: "Server/Client boundaries, streaming, dynamic imports, and accessible interactive graphs.",
        prerequisites: ["fs-ts"],
        position: { x: 590, y: 45 },
        linkedSkillId: "sk-react",
        proveHref: "/student/skills",
        proveLabel: "Sync GitHub React Repos",
        resources: [
          { label: "React Official Docs", url: "https://react.dev/learn", source: "react.dev" },
          { label: "Next.js App Router Docs", url: "https://nextjs.org/docs", source: "Next.js" },
        ],
      },
      {
        id: "fs-db",
        title: "PostgreSQL & API Validation",
        phase: "Core Craft",
        description: "Zod-validated Route Handlers, Supabase RLS, and predictable error states.",
        prerequisites: ["fs-html"],
        position: { x: 310, y: 195 },
        linkedSkillId: "sk-sql",
        proveHref: "/student/academics",
        proveLabel: "Submit DB Lab Proof",
        resources: [
          { label: "Supabase RLS Guide", url: "https://supabase.com/docs/guides/auth/row-level-security", source: "Supabase" },
        ],
      },
      {
        id: "fs-test",
        title: "Testing & Cloud Deployment",
        phase: "Production & Proof",
        description: "Unit & integration testing with Vitest, CI checks, and production build optimization.",
        prerequisites: ["fs-react", "fs-db"],
        position: { x: 870, y: 120 },
        linkedSkillId: "sk-docker",
        proveHref: "/student/mock-drive",
        proveLabel: "Take 3-Round Mock Drive",
        resources: [
          { label: "Vitest Documentation", url: "https://vitest.dev/guide/", source: "Vitest" },
        ],
      },
    ],
  },
  {
    id: "ai-data",
    title: "AI & Data Engineer",
    badge: "roadmap.sh/ai-data-scientist",
    sourceTag: "Open-Source Curriculum",
    summary:
      "Build reliable Python data pipelines, SQL analytics, risk models, and deterministic-fallback LLM agents.",
    nodes: [
      {
        id: "ai-py",
        title: "Python & Analytical Foundations",
        phase: "Foundations",
        description: "Vectorized Python, typing, statistical rigor, and clean data transformation pipelines.",
        prerequisites: [],
        position: { x: 40, y: 120 },
        linkedSkillId: "sk-py",
        proveHref: "/student/bounties",
        proveLabel: "Solve Fraud Pipeline Bounty",
        resources: [
          { label: "roadmap.sh/python", url: "https://roadmap.sh/python", source: "roadmap.sh" },
        ],
      },
      {
        id: "ai-sql",
        title: "SQL Analytics & Feature Stores",
        phase: "Core Craft",
        description: "Window functions, cohort rollups, and latency-bounded feature queries.",
        prerequisites: ["ai-py"],
        position: { x: 330, y: 45 },
        linkedSkillId: "sk-sql",
        proveHref: "/student/academics",
        proveLabel: "Submit SQL Analytics Lab",
        resources: [
          { label: "PostgreSQL Window Functions", url: "https://www.postgresql.org/docs/current/tutorial-window.html", source: "PostgreSQL" },
        ],
      },
      {
        id: "ai-risk",
        title: "Risk Modeling & Fairness Audits",
        phase: "Core Craft",
        description: "Adverse-impact metrics (Four-Fifths 0.80 rule), explainability reason codes, and calibration.",
        prerequisites: ["ai-py"],
        position: { x: 330, y: 195 },
        linkedSkillId: "sk-fin",
        proveHref: "/student/skills",
        proveLabel: "Upload Risk Notebook Proof",
        resources: [
          { label: "Google ML Crash Course", url: "https://developers.google.com/machine-learning/crash-course", source: "Google OSS" },
        ],
      },
      {
        id: "ai-agents",
        title: "Structured LLM Agents & Fallbacks",
        phase: "Production & Proof",
        description: "Zod schema enforcement, human-in-the-loop gates, and deterministic fallbacks.",
        prerequisites: ["ai-sql", "ai-risk"],
        position: { x: 640, y: 120 },
        proveHref: "/student/defense",
        proveLabel: "Defend Agent Architecture",
        resources: [
          { label: "roadmap.sh/ai-agents", url: "https://roadmap.sh/ai-agents", source: "roadmap.sh" },
        ],
      },
    ],
  },
  {
    id: "devops",
    title: "DevOps & Cloud",
    badge: "roadmap.sh/devops",
    sourceTag: "Open-Source Curriculum",
    summary:
      "Linux systems, container orchestration, supply-chain security, and automated infrastructure pipelines.",
    nodes: [
      {
        id: "do-linux",
        title: "Linux, Processes & Networking",
        phase: "Foundations",
        description: "Systemd services, sockets, permissions, and shell diagnostics.",
        prerequisites: [],
        position: { x: 40, y: 120 },
        proveHref: "/student/academics",
        proveLabel: "Study Linux Flashcards",
        resources: [
          { label: "roadmap.sh/linux", url: "https://roadmap.sh/linux", source: "roadmap.sh" },
        ],
      },
      {
        id: "do-docker",
        title: "Containers, Docker & Compose",
        phase: "Core Craft",
        description: "Image layering, non-root containers, resource quotas, and container networking.",
        prerequisites: ["do-linux"],
        position: { x: 330, y: 120 },
        linkedSkillId: "sk-docker",
        proveHref: "/student/campus",
        proveLabel: "Cloud Hackathon QR Proof",
        resources: [
          { label: "roadmap.sh/docker", url: "https://roadmap.sh/docker", source: "roadmap.sh" },
        ],
      },
      {
        id: "do-sec",
        title: "Zero-Trust Secrets & AppSec",
        phase: "Production & Proof",
        description: "OIDC tokens, CSP headers, rate limiting, and immutable audit logs.",
        prerequisites: ["do-docker"],
        position: { x: 630, y: 45 },
        linkedSkillId: "sk-sec",
        proveHref: "/student/defense",
        proveLabel: "Defend Security Setup",
        resources: [
          { label: "roadmap.sh/cyber-security", url: "https://roadmap.sh/cyber-security", source: "roadmap.sh" },
        ],
      },
      {
        id: "do-sys",
        title: "Reliability, SLAs & Observability",
        phase: "Production & Proof",
        description: "p95/p99 latency budgets, alerting thresholds, and runbook automation.",
        prerequisites: ["do-docker"],
        position: { x: 630, y: 195 },
        linkedSkillId: "sk-sys",
        proveHref: "/student/mock-drive",
        proveLabel: "Run Systems Mock Drive",
        resources: [
          { label: "Google SRE Book (Free)", url: "https://sre.google/sre-book/table-of-contents/", source: "Google SRE" },
        ],
      },
    ],
  },
  {
    id: "mechanical-cad",
    title: "Mechanical, CAD & Embedded",
    badge: "Non-CS Engineering Track",
    sourceTag: "Open Engineering Curriculum",
    summary:
      "Designed specifically for Mechanical, Aerospace, and ECE builders: parametric CAD/FEA, PLC/SCADA, ROS2 firmware, and supply optimization.",
    nodes: [
      {
        id: "mc-cad",
        title: "Parametric CAD & FEA Stress Analysis",
        phase: "Foundations",
        description: "Assemblies, GD&T tolerances, Von Mises stress convergence, and topology optimization.",
        prerequisites: [],
        position: { x: 40, y: 120 },
        linkedSkillId: "sk-cad",
        proveHref: "/student/skills",
        proveLabel: "Upload CAD / FEA Portfolio",
        resources: [
          { label: "MIT OCW Mechanical Design", url: "https://ocw.mit.edu/", source: "MIT OCW" },
          { label: "FreeCAD Open Docs", url: "https://wiki.freecad.org/Tutorials", source: "FreeCAD OSS" },
        ],
      },
      {
        id: "mc-plc",
        title: "Industrial PLC & SCADA Automation",
        phase: "Core Craft",
        description: "Ladder logic, sensor interlocks, safety relays, and factory telemetry.",
        prerequisites: ["mc-cad"],
        position: { x: 330, y: 45 },
        linkedSkillId: "sk-plc",
        proveHref: "/student/academics",
        proveLabel: "Submit Robotics Lab Report",
        resources: [
          { label: "OpenPLC Documentation", url: "https://autonomylogic.com/docs/", source: "OpenPLC OSS" },
        ],
      },
      {
        id: "mc-ros",
        title: "Embedded Firmware & ROS2",
        phase: "Core Craft",
        description: "Real-time actuator control loops, CAN/UART buses, and ROS2 pub-sub nodes.",
        prerequisites: ["mc-cad"],
        position: { x: 330, y: 195 },
        linkedSkillId: "sk-ros",
        proveHref: "/student/campus",
        proveLabel: "Book Robotics Lab / Workshop",
        resources: [
          { label: "ROS2 Humble Tutorials", url: "https://docs.ros.org/en/humble/Tutorials.html", source: "ROS2 OSS" },
        ],
      },
      {
        id: "mc-scm",
        title: "Manufacturing Ops & Supply Optimization",
        phase: "Production & Proof",
        description: "BOM lead-time buffering, stockout forecasting, and AeroForge bracket sprints.",
        prerequisites: ["mc-plc", "mc-ros"],
        position: { x: 640, y: 120 },
        linkedSkillId: "sk-scm",
        proveHref: "/student/bounties",
        proveLabel: "Solve AeroForge CAD Bounty",
        resources: [
          { label: "MIT MicroMasters Supply Chain", url: "https://ocw.mit.edu/", source: "MIT OCW" },
        ],
      },
    ],
  },
];

export function resolveRoadmapTrack(
  trackId: string,
  studentSkills: StudentSkill[],
  progress?: StudentRoadmapProgress
): ResolvedRoadmapTrack {
  const track =
    ROADMAP_CATALOG.find((t) => t.id === trackId) ?? ROADMAP_CATALOG[0];

  const verifiedSkillIds = new Set(
    studentSkills
      .filter((s) => s.status === "verified")
      .map((s) => s.skillId)
  );

  const nodes: ResolvedRoadmapNode[] = track.nodes.map((node) => {
    const autoVerified = Boolean(
      node.linkedSkillId && verifiedSkillIds.has(node.linkedSkillId)
    );
    const manualStatus = progress?.nodeStatuses[node.id] ?? "not_started";
    const status: RoadmapNodeStatus = autoVerified ? "verified" : manualStatus;
    return {
      ...node,
      status,
      autoVerified,
      userNote: progress?.nodeNotes[node.id] ?? "",
    };
  });

  const statusById = new Map(nodes.map((n) => [n.id, n.status]));
  const edges: ResolvedRoadmapTrack["edges"] = [];
  track.nodes.forEach((n) => {
    n.prerequisites.forEach((preId) => {
      const targetStatus = statusById.get(n.id);
      edges.push({
        id: `rm-edge-${preId}-${n.id}`,
        source: preId,
        target: n.id,
        animated: targetStatus === "verified" || targetStatus === "in_progress",
      });
    });
  });

  const verifiedCount = nodes.filter((n) => n.status === "verified").length;
  const completedOrVerifiedCount = nodes.filter(
    (n) => n.status === "completed" || n.status === "verified"
  ).length;
  const inProgressCount = nodes.filter((n) => n.status === "in_progress").length;
  const completionPct =
    nodes.length > 0
      ? Math.round((completedOrVerifiedCount / nodes.length) * 100)
      : 0;

  const nextRecommendedNode =
    nodes.find((n) => n.status === "in_progress") ??
    nodes.find(
      (n) =>
        n.status === "not_started" &&
        n.prerequisites.every((p) => {
          const ps = statusById.get(p);
          return ps === "completed" || ps === "verified";
        })
    ) ??
    nodes.find((n) => n.status === "not_started") ??
    null;

  return {
    track,
    nodes,
    edges,
    stats: {
      totalNodes: nodes.length,
      completedOrVerifiedCount,
      verifiedCount,
      inProgressCount,
      completionPct,
      nextRecommendedNode,
    },
  };
}

export function validateRoadmapCatalog(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  for (const track of ROADMAP_CATALOG) {
    const ids = new Set(track.nodes.map((n) => n.id));
    for (const node of track.nodes) {
      for (const pre of node.prerequisites) {
        if (!ids.has(pre)) {
          errors.push(`Track '${track.id}' node '${node.id}' has unknown prerequisite '${pre}'.`);
        }
        if (pre === node.id) {
          errors.push(`Track '${track.id}' node '${node.id}' self-references.`);
        }
      }
    }
    // Check acyclicity via DFS
    const visiting = new Set<string>();
    const visited = new Set<string>();
    const nodeMap = new Map(track.nodes.map((n) => [n.id, n]));
    const hasCycle = (id: string): boolean => {
      if (visiting.has(id)) return true;
      if (visited.has(id)) return false;
      visiting.add(id);
      for (const pre of nodeMap.get(id)?.prerequisites ?? []) {
        if (hasCycle(pre)) return true;
      }
      visiting.delete(id);
      visited.add(id);
      return false;
    };
    for (const node of track.nodes) {
      if (hasCycle(node.id)) {
        errors.push(`Cycle detected in roadmap track '${track.id}'.`);
        break;
      }
    }
  }
  return { valid: errors.length === 0, errors };
}
