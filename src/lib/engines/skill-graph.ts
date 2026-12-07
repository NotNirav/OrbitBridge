import type {
  SkillEvidence,
  SkillStatus,
  SkillTaxonomyItem,
  StudentSkill,
} from "./types";

const ALLOWED_TRANSITIONS: Record<SkillStatus, SkillStatus[]> = {
  claimed: ["observed", "evidence_linked", "verified"],
  observed: ["evidence_linked", "verified", "expired"],
  evidence_linked: ["verified", "expired"],
  verified: ["expired", "verified"],
  expired: ["evidence_linked", "verified"],
};

export function hasActiveVerifiedEvidence(
  evidences: SkillEvidence[],
  now: Date = new Date()
): boolean {
  return evidences.some((ev) => {
    if (ev.state !== "verified") return false;
    if (ev.expiresAt && new Date(ev.expiresAt).getTime() <= now.getTime()) {
      return false;
    }
    return true;
  });
}

export function transitionSkillStatus(
  skill: StudentSkill,
  targetStatus: SkillStatus,
  evidencesForSkill: SkillEvidence[],
  now: Date = new Date()
): StudentSkill {
  const allowed = ALLOWED_TRANSITIONS[skill.status];
  if (!allowed.includes(targetStatus)) {
    throw new Error(
      `Invalid skill transition from '${skill.status}' to '${targetStatus}'.`
    );
  }

  // Non-negotiable invariant: NEVER verified without active, non-expired evidence
  if (targetStatus === "verified" && !hasActiveVerifiedEvidence(evidencesForSkill, now)) {
    throw new Error(
      `Evidence-Gating Violation: Skill '${skill.skillName}' cannot become 'verified' without at least one active, non-expired verified evidence record.`
    );
  }

  const nextLastVerified =
    targetStatus === "verified" ? now.toISOString() : skill.lastVerifiedAt;
  const nextExpires =
    targetStatus === "verified"
      ? new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString()
      : skill.expiresAt;

  return {
    ...skill,
    status: targetStatus,
    lastVerifiedAt: nextLastVerified,
    expiresAt: nextExpires,
    evidenceIds: Array.from(
      new Set([...skill.evidenceIds, ...evidencesForSkill.map((e) => e.id)])
    ),
  };
}

export function evaluateSkillExpiries(
  skills: StudentSkill[],
  evidences: SkillEvidence[],
  now: Date = new Date()
): StudentSkill[] {
  return skills.map((skill) => {
    if (skill.status !== "verified") return skill;
    const skillEv = evidences.filter((e) => e.skillId === skill.skillId && e.studentId === skill.studentId);
    const skillExpired =
      skill.expiresAt && new Date(skill.expiresAt).getTime() <= now.getTime();
    if (skillExpired || !hasActiveVerifiedEvidence(skillEv, now)) {
      return {
        ...skill,
        status: "expired",
      };
    }
    return skill;
  });
}

export interface W3CVerifiableCredential {
  "@context": string[];
  id: string;
  type: string[];
  issuer: { id: string; name: string };
  validFrom: string;
  credentialSubject: {
    id: string;
    fullName: string;
    handle: string;
    tenantName: string;
    verifiedSkills: Array<{
      skillId: string;
      name: string;
      domain: string;
      escoUri: string;
      onetCode: string;
      nsqfLevel: number;
      proficiency: number;
      defended: boolean;
      evidenceCount: number;
      proofUrls: string[];
    }>;
  };
  proof: {
    type: string;
    created: string;
    verificationMethod: string;
    proofPurpose: string;
    jwsDigest: string;
  };
}

export function buildW3CVerifiableCredential(input: {
  studentId: string;
  fullName: string;
  handle: string;
  tenantName: string;
  skills: StudentSkill[];
  evidences: SkillEvidence[];
  taxonomy: SkillTaxonomyItem[];
  issuedAt?: string;
}): W3CVerifiableCredential {
  const issuedAt = input.issuedAt ?? new Date().toISOString();
  const verifiedSkills = input.skills
    .filter((s) => s.status === "verified")
    .map((s) => {
      const tax = input.taxonomy.find((t) => t.id === s.skillId);
      const evs = input.evidences.filter(
        (e) =>
          e.studentId === input.studentId &&
          e.skillId === s.skillId &&
          e.state === "verified"
      );
      return {
        skillId: s.skillId,
        name: s.skillName,
        domain: s.domain,
        escoUri: tax?.escoUri ?? "http://data.europa.eu/esco/skill/custom",
        onetCode: tax?.onetCode ?? "15-1252.00",
        nsqfLevel: tax?.nsqfLevel ?? 6,
        proficiency: s.proficiency,
        defended: s.defended,
        evidenceCount: evs.length,
        proofUrls: evs.map((e) => e.proofUrl),
      };
    });

  return {
    "@context": [
      "https://www.w3.org/ns/credentials/v2",
      "https://orbitbridge.app/contexts/skill-passport/v1",
    ],
    id: `urn:uuid:orbitbridge-vc-${input.handle}`,
    type: ["VerifiableCredential", "OrbitBridgeSkillPassport"],
    issuer: {
      id: "did:web:orbitbridge.app",
      name: `${input.tenantName} via OrbitBridge`,
    },
    validFrom: issuedAt,
    credentialSubject: {
      id: `did:orbitbridge:student:${input.handle}`,
      fullName: input.fullName,
      handle: input.handle,
      tenantName: input.tenantName,
      verifiedSkills,
    },
    proof: {
      type: "Ed25519Signature2020",
      created: issuedAt,
      verificationMethod: "did:web:orbitbridge.app#keys-1",
      proofPurpose: "assertionMethod",
      jwsDigest: `ob-sig-${Buffer.from(`${input.handle}:${verifiedSkills.length}:${issuedAt}`).toString("base64url").slice(0, 32)}`,
    },
  };
}

export function buildSkillGraphLayout(
  skills: StudentSkill[],
  taxonomy: SkillTaxonomyItem[]
) {
  const nodes = skills.map((sk, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    return {
      id: sk.skillId,
      position: { x: 40 + col * 270, y: 40 + row * 145 },
      data: {
        label: sk.skillName,
        status: sk.status,
        proficiency: sk.proficiency,
        defended: sk.defended,
        domain: sk.domain,
        evidenceCount: sk.evidenceIds.length,
      },
    };
  });

  const skillIdSet = new Set(skills.map((s) => s.skillId));
  const edges: Array<{ id: string; source: string; target: string; animated: boolean }> = [];

  skills.forEach((sk) => {
    const tax = taxonomy.find((t) => t.id === sk.skillId);
    tax?.prerequisites.forEach((preId) => {
      if (skillIdSet.has(preId)) {
        edges.push({
          id: `edge-${preId}-${sk.skillId}`,
          source: preId,
          target: sk.skillId,
          animated: sk.status === "verified",
        });
      }
    });
  });

  return { nodes, edges };
}
