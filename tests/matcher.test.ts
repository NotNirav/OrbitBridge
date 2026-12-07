import { describe, it, expect } from "vitest";
import { matchStudentsToRequirements } from "@/lib/engines/matcher";
import { createInitialSeedState } from "@/lib/data/seed-data";

describe("Explainable Talent Matcher", () => {
  it("ranks verified + code-defended candidates with transparent reason codes and clickable evidence links", () => {
    const seed = createInitialSeedState();
    const matches = matchStudentsToRequirements({
      students: seed.profiles,
      studentSkills: seed.studentSkills,
      skillEvidence: seed.skillEvidence,
      bountySubmissions: seed.bountySubmissions,
      requiredSkillIds: ["sk-ts", "sk-sql"],
      minCgpa: 7.5,
    });

    expect(matches.length).toBeGreaterThan(0);
    const top = matches[0];
    expect(top.reasonCodes.length).toBeGreaterThan(0);
    expect(top.factors.length).toBeGreaterThan(0);
    expect(top.evidenceLinks.length).toBeGreaterThan(0);
  });
});
