import type {
  BountySubmission,
  Profile,
  SkillEvidence,
  StudentSkill,
} from "./types";

export interface ExplainableTalentMatch {
  student: Profile;
  matchScore: number;
  confidence: "high" | "medium" | "low";
  reasonCodes: string[];
  factors: string[];
  matchedSkills: Array<{
    skillId: string;
    skillName: string;
    status: StudentSkill["status"];
    defended: boolean;
    proficiency: number;
  }>;
  missingSkillIds: string[];
  evidenceLinks: Array<{
    evidenceId: string;
    title: string;
    proofUrl: string;
    sourceType: SkillEvidence["sourceType"];
  }>;
}

export function matchStudentsToRequirements(input: {
  students: Profile[];
  studentSkills: StudentSkill[];
  skillEvidence: SkillEvidence[];
  bountySubmissions?: BountySubmission[];
  requiredSkillIds: string[];
  minCgpa?: number;
}): ExplainableTalentMatch[] {
  const minCgpa = input.minCgpa ?? 0;

  return input.students
    .filter((s) => s.role === "student")
    .map((student) => {
      const skills = input.studentSkills.filter(
        (sk) => sk.studentId === student.id
      );
      const evidences = input.skillEvidence.filter(
        (ev) => ev.studentId === student.id && ev.state === "verified"
      );
      const bountyWins = (input.bountySubmissions ?? []).filter(
        (b) =>
          b.studentId === student.id &&
          (b.status === "verified_awarded" || b.status === "fast_tracked")
      );

      const matchedSkills: ExplainableTalentMatch["matchedSkills"] = [];
      const missingSkillIds: string[] = [];
      const reasonCodes: string[] = [];
      const factors: string[] = [];

      let score = 0;
      const targetSkills =
        input.requiredSkillIds.length > 0
          ? input.requiredSkillIds
          : skills.filter((s) => s.status === "verified").map((s) => s.skillId);

      const perSkillWeight = targetSkills.length > 0 ? 60 / targetSkills.length : 0;

      targetSkills.forEach((reqId) => {
        const found = skills.find((s) => s.skillId === reqId);
        if (found && found.status === "verified") {
          score += perSkillWeight;
          matchedSkills.push({
            skillId: found.skillId,
            skillName: found.skillName,
            status: found.status,
            defended: found.defended,
            proficiency: found.proficiency,
          });
          factors.push(
            `Verified ${found.skillName} (${found.proficiency}%${found.defended ? ", Code-Defended" : ""})`
          );
          if (found.defended) {
            score += 8;
            reasonCodes.push(`CODE_DEFENDED_${reqId.toUpperCase()}`);
          } else {
            reasonCodes.push(`VERIFIED_${reqId.toUpperCase()}`);
          }
        } else if (found && found.status === "evidence_linked") {
          score += perSkillWeight * 0.55;
          matchedSkills.push({
            skillId: found.skillId,
            skillName: found.skillName,
            status: found.status,
            defended: false,
            proficiency: found.proficiency,
          });
          factors.push(`Evidence-linked ${found.skillName} (awaiting defense)`);
          reasonCodes.push(`EVIDENCE_LINKED_${reqId.toUpperCase()}`);
        } else {
          missingSkillIds.push(reqId);
          reasonCodes.push(`MISSING_${reqId.toUpperCase()}`);
        }
      });

      // CGPA bonus
      const cgpa = student.cgpa ?? 0;
      if (cgpa >= minCgpa) {
        score += Math.min(20, Math.round((cgpa / 10) * 20));
        reasonCodes.push("ACADEMIC_THRESHOLD_MET");
        factors.push(`CGPA ${cgpa.toFixed(2)} meets threshold`);
      } else {
        factors.push(`CGPA ${cgpa.toFixed(2)} below ${minCgpa}`);
      }

      // Industry Micro-Bounty bonus
      if (bountyWins.length > 0) {
        score += 15;
        reasonCodes.push("INDUSTRY_BOUNTY_PROVEN");
        factors.push(`${bountyWins.length} Industry-Verified Micro-Bounty win(s)`);
      }

      const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
      const confidence: ExplainableTalentMatch["confidence"] =
        evidences.length >= 2 && missingSkillIds.length === 0
          ? "high"
          : evidences.length >= 1
            ? "medium"
            : "low";

      return {
        student,
        matchScore: clampedScore,
        confidence,
        reasonCodes: Array.from(new Set(reasonCodes)),
        factors,
        matchedSkills,
        missingSkillIds,
        evidenceLinks: evidences.map((e) => ({
          evidenceId: e.id,
          title: e.title,
          proofUrl: e.proofUrl,
          sourceType: e.sourceType,
        })),
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}
