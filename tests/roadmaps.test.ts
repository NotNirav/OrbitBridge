import { describe, it, expect } from "vitest";
import {
  ROADMAP_CATALOG,
  resolveRoadmapTrack,
  validateRoadmapCatalog,
} from "@/lib/engines/roadmaps";
import type { StudentRoadmapProgress, StudentSkill } from "@/lib/engines/types";

describe("Open-Source Career Roadmaps Engine", () => {
  it("validates all 5 roadmap tracks have valid DAG prerequisites with zero cycles", () => {
    expect(ROADMAP_CATALOG.length).toBeGreaterThanOrEqual(5);
    const check = validateRoadmapCatalog();
    expect(check.valid).toBe(true);
    expect(check.errors).toEqual([]);
  });

  it("auto-elevates roadmap nodes to verified when matching studentSkills are verified", () => {
    const skills: StudentSkill[] = [
      {
        id: "ss-1",
        tenantId: "tenant-apex",
        studentId: "stu-aarav",
        skillId: "sk-ts",
        skillName: "TypeScript & Node.js",
        domain: "CS",
        status: "verified",
        proficiency: 91,
        defended: true,
        evidenceIds: ["ev-1"],
      },
      {
        id: "ss-2",
        tenantId: "tenant-apex",
        studentId: "stu-aarav",
        skillId: "sk-sql",
        skillName: "PostgreSQL & Query Tuning",
        domain: "Data",
        status: "verified",
        proficiency: 85,
        defended: false,
        evidenceIds: ["ev-2"],
      },
    ];

    const progress: StudentRoadmapProgress = {
      studentId: "stu-aarav",
      activeTrackId: "backend",
      streakDays: 6,
      nodeStatuses: { "be-http": "completed", "be-docker": "in_progress" },
      nodeNotes: { "be-http": "Reviewed HTTP semantics" },
      updatedAt: "2026-12-07T00:00:00.000Z",
    };

    const resolved = resolveRoadmapTrack("backend", skills, progress);
    expect(resolved.stats.verifiedCount).toBe(2);
    expect(resolved.stats.completedOrVerifiedCount).toBe(3);
    expect(resolved.stats.completionPct).toBe(50);
    expect(resolved.stats.nextRecommendedNode?.id).toBe("be-docker");
    expect(resolved.nodes.find((n) => n.id === "be-ts")?.autoVerified).toBe(true);
  });
});
