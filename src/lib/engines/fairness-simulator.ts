import type { Profile, StudentSkill } from "./types";

export interface SimulationPolicyParams {
  minCgpa: number;
  maxBacklogs: number;
  requireVerifiedSkill: boolean;
  requiredSkillId: string;
  simulateTwoWeekBootcampLiftPct: number; // % of unverified students uplifted via bootcamp
}

export interface GroupFairnessMetric {
  group: string;
  totalCount: number;
  eligibleCount: number;
  selectionRate: number;
  impactRatioVsHighest: number;
  passesFourFifths: boolean;
}

export interface FairnessDimensionReport {
  dimension: "gender" | "category" | "branch";
  highestRateGroup: string;
  lowestImpactRatio: number;
  adverseImpactFlagged: boolean;
  groups: GroupFairnessMetric[];
}

export interface WhatIfSimulationResult {
  totalStudents: number;
  baselineEligibleCount: number;
  simulatedEligibleCount: number;
  baselinePlacementRatePct: number;
  simulatedPlacementRatePct: number;
  atRiskStudentIds: string[];
  dimensions: FairnessDimensionReport[];
  overallFourFifthsPass: boolean;
  summaryAdvice: string;
}

function computeDimension(
  students: Profile[],
  eligibleIds: Set<string>,
  dimension: "gender" | "category" | "branch"
): FairnessDimensionReport {
  const buckets = new Map<string, { total: number; eligible: number }>();

  students.forEach((s) => {
    const key =
      dimension === "gender"
        ? s.gender ?? "Unknown"
        : dimension === "category"
          ? s.category ?? "General"
          : s.branch ?? "General";
    const cur = buckets.get(key) ?? { total: 0, eligible: 0 };
    cur.total += 1;
    if (eligibleIds.has(s.id)) cur.eligible += 1;
    buckets.set(key, cur);
  });

  let maxRate = 0;
  let highestGroup = "N/A";
  for (const [group, stats] of buckets.entries()) {
    const rate = stats.total > 0 ? stats.eligible / stats.total : 0;
    if (rate > maxRate) {
      maxRate = rate;
      highestGroup = group;
    }
  }

  const groups: GroupFairnessMetric[] = Array.from(buckets.entries()).map(
    ([group, stats]) => {
      const selectionRate = stats.total > 0 ? stats.eligible / stats.total : 0;
      const impactRatioVsHighest =
        maxRate > 0 ? Number((selectionRate / maxRate).toFixed(3)) : 1;
      const passesFourFifths =
        maxRate === 0 ? true : impactRatioVsHighest >= 0.8;
      return {
        group,
        totalCount: stats.total,
        eligibleCount: stats.eligible,
        selectionRate: Number((selectionRate * 100).toFixed(1)),
        impactRatioVsHighest,
        passesFourFifths,
      };
    }
  );

  const lowestImpactRatio =
    groups.length > 0
      ? Math.min(...groups.map((g) => g.impactRatioVsHighest))
      : 1;

  return {
    dimension,
    highestRateGroup: highestGroup,
    lowestImpactRatio: Number(lowestImpactRatio.toFixed(3)),
    adverseImpactFlagged: groups.some((g) => !g.passesFourFifths && g.totalCount >= 2),
    groups,
  };
}

export function runWhatIfFairnessSimulation(
  students: Profile[],
  studentSkills: StudentSkill[],
  params: SimulationPolicyParams
): WhatIfSimulationResult {
  const onlyStudents = students.filter((s) => s.role === "student");

  // Baseline fixed standard policy: CGPA >= 7.5, backlogs == 0, verified requiredSkillId
  const baselineEligibleIds = new Set<string>();
  const simulatedEligibleIds = new Set<string>();
  const atRiskStudentIds: string[] = [];

  // Deterministic uplift selection for bootcamp simulation
  const skillCandidates = onlyStudents.filter((stu) => {
    const hasSkill = studentSkills.some(
      (sk) =>
        sk.studentId === stu.id &&
        sk.skillId === params.requiredSkillId &&
        sk.status === "verified"
    );
    return !hasSkill;
  });
  const upliftCount = Math.round(
    (skillCandidates.length * Math.max(0, Math.min(100, params.simulateTwoWeekBootcampLiftPct))) /
      100
  );
  const upliftedIds = new Set(
    skillCandidates.slice(0, upliftCount).map((s) => s.id)
  );

  onlyStudents.forEach((stu) => {
    const cgpa = stu.cgpa ?? 0;
    const backlogs = stu.backlogs ?? 0;
    const hasRequiredVerified = studentSkills.some(
      (sk) =>
        sk.studentId === stu.id &&
        (params.requiredSkillId === "any"
          ? sk.status === "verified"
          : sk.skillId === params.requiredSkillId && sk.status === "verified")
    );

    if (cgpa >= 7.5 && backlogs <= 0 && hasRequiredVerified) {
      baselineEligibleIds.add(stu.id);
    }

    const simSkillOk =
      !params.requireVerifiedSkill ||
      hasRequiredVerified ||
      upliftedIds.has(stu.id);

    if (
      cgpa >= params.minCgpa &&
      backlogs <= params.maxBacklogs &&
      simSkillOk
    ) {
      simulatedEligibleIds.add(stu.id);
    } else {
      atRiskStudentIds.push(stu.id);
    }
  });

  const total = onlyStudents.length || 1;
  const genderDim = computeDimension(onlyStudents, simulatedEligibleIds, "gender");
  const categoryDim = computeDimension(
    onlyStudents,
    simulatedEligibleIds,
    "category"
  );
  const branchDim = computeDimension(onlyStudents, simulatedEligibleIds, "branch");
  const dimensions = [genderDim, categoryDim, branchDim];
  const overallFourFifthsPass = !dimensions.some((d) => d.adverseImpactFlagged);

  const baselineRate = Number(
    ((baselineEligibleIds.size / total) * 100).toFixed(1)
  );
  const simulatedRate = Number(
    ((simulatedEligibleIds.size / total) * 100).toFixed(1)
  );

  const summaryAdvice = overallFourFifthsPass
    ? `Policy satisfies the Four-Fifths (0.80) benchmark across gender, category, and branch with ${simulatedEligibleIds.size}/${onlyStudents.length} eligible students (${simulatedRate}%).`
    : `Four-Fifths (0.80) adverse-impact alert triggered! Lowest ratio is ${Math.min(
        ...dimensions.map((d) => d.lowestImpactRatio)
      ).toFixed(2)}. Consider lowering CGPA cutoff or running a targeted 2-week skill verification bootcamp.`;

  return {
    totalStudents: onlyStudents.length,
    baselineEligibleCount: baselineEligibleIds.size,
    simulatedEligibleCount: simulatedEligibleIds.size,
    baselinePlacementRatePct: baselineRate,
    simulatedPlacementRatePct: simulatedRate,
    atRiskStudentIds,
    dimensions,
    overallFourFifthsPass,
    summaryAdvice,
  };
}
