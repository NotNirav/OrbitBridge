import { describe, it, expect } from "vitest";
import { runWhatIfFairnessSimulation } from "@/lib/engines/fairness-simulator";
import { createInitialSeedState } from "@/lib/data/seed-data";

describe("Four-Fifths (0.80) Fairness & Digital Twin What-If Simulator", () => {
  it("flags adverse impact when selection ratio across groups falls below 0.80", () => {
    const seed = createInitialSeedState();
    const apexStudents = seed.profiles.filter(
      (p) => p.tenantId === "tenant-apex" && p.role === "student"
    );
    const apexSkills = seed.studentSkills.filter((s) => s.tenantId === "tenant-apex");

    const strictSim = runWhatIfFairnessSimulation(apexStudents, apexSkills, {
      minCgpa: 8.5,
      maxBacklogs: 0,
      requireVerifiedSkill: true,
      requiredSkillId: "sk-ts",
      simulateTwoWeekBootcampLiftPct: 0,
    });

    expect(strictSim.totalStudents).toBeGreaterThan(20);
    expect(strictSim.overallFourFifthsPass).toBe(false);
    expect(strictSim.summaryAdvice).toContain("Four-Fifths");
  });

  it("improves placement rate and fairness when relaxing cutoff and running 2-week bootcamp", () => {
    const seed = createInitialSeedState();
    const apexStudents = seed.profiles.filter(
      (p) => p.tenantId === "tenant-apex" && p.role === "student"
    );
    const apexSkills = seed.studentSkills.filter((s) => s.tenantId === "tenant-apex");

    const inclusiveSim = runWhatIfFairnessSimulation(apexStudents, apexSkills, {
      minCgpa: 6.5,
      maxBacklogs: 1,
      requireVerifiedSkill: true,
      requiredSkillId: "sk-ts",
      simulateTwoWeekBootcampLiftPct: 100,
    });

    expect(inclusiveSim.simulatedPlacementRatePct).toBeGreaterThan(
      inclusiveSim.baselinePlacementRatePct
    );
    expect(inclusiveSim.overallFourFifthsPass).toBe(true);
  });
});
