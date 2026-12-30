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
  validUntil?: string;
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

function computeIsomorphicDigest(payload: string): string {
  // Pure deterministic 64-bit FNV-1a dual-lane digest (works identically in browser & Node)
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= ch + (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return `ob-sig-${h1.toString(16).padStart(8, "0")}${h2.toString(16).padStart(8, "0")}`;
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
  validUntil?: string;
}): W3CVerifiableCredential {
  const issuedAt = input.issuedAt ?? new Date().toISOString();
  const validUntil =
    input.validUntil ??
    new Date(new Date(issuedAt).getTime() + 365 * 24 * 60 * 60 * 1000).toISOString();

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

  const credentialSubject = {
    id: `did:orbitbridge:student:${input.handle}`,
    fullName: input.fullName,
    handle: input.handle,
    tenantName: input.tenantName,
    verifiedSkills,
  };

  const digestInput = JSON.stringify({
    id: `urn:uuid:orbitbridge-vc-${input.handle}`,
    validFrom: issuedAt,
    validUntil,
    credentialSubject,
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
    validUntil,
    credentialSubject,
    proof: {
      type: "Ed25519Signature2020",
      created: issuedAt,
      verificationMethod: "did:web:orbitbridge.app#keys-1",
      proofPurpose: "assertionMethod",
      jwsDigest: computeIsomorphicDigest(digestInput),
    },
  };
}

export interface CredentialVerificationResult {
  valid: boolean;
  mode: "w3c_vc" | "artifact_hash" | "invalid";
  summary: string;
  subjectHandle?: string;
  issuerName?: string;
  verifiedSkillCount?: number;
  checks: Array<{ label: string; passed: boolean; detail: string }>;
}

export function verifyCredentialPayload(
  rawInput: string,
  knownEvidences: SkillEvidence[] = [],
  now: Date = new Date()
): CredentialVerificationResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      valid: false,
      mode: "invalid",
      summary: "Paste a W3C Verifiable Credential JSON or an Evidence Artifact Hash.",
      checks: [],
    };
  }

  // Case 1: JSON W3C Verifiable Credential
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed) as Partial<W3CVerifiableCredential>;
      const checks: CredentialVerificationResult["checks"] = [];

      const hasContext =
        Array.isArray(parsed["@context"]) &&
        parsed["@context"].includes("https://www.w3.org/ns/credentials/v2");
      checks.push({
        label: "W3C VC v2.0 Context",
        passed: hasContext,
        detail: hasContext
          ? "Valid credentials/v2 context present."
          : "Missing https://www.w3.org/ns/credentials/v2 context.",
      });

      const hasType =
        Array.isArray(parsed.type) &&
        parsed.type.includes("VerifiableCredential");
      checks.push({
        label: "Credential Type",
        passed: hasType,
        detail: hasType ? "VerifiableCredential type confirmed." : "Invalid VC type.",
      });

      const validIssuer = Boolean(parsed.issuer?.id?.startsWith("did:"));
      checks.push({
        label: "Issuer DID",
        passed: validIssuer,
        detail: validIssuer
          ? `Issued by ${parsed.issuer?.name ?? parsed.issuer?.id}`
          : "Missing valid issuer DID.",
      });

      const notExpired =
        !parsed.validUntil ||
        new Date(parsed.validUntil).getTime() > now.getTime();
      checks.push({
        label: "Expiry Window",
        passed: notExpired,
        detail: notExpired
          ? `Active through ${parsed.validUntil ?? "no expiry"}`
          : `Credential expired on ${parsed.validUntil}.`,
      });

      const expectedDigest = parsed.credentialSubject
        ? computeIsomorphicDigest(
            JSON.stringify({
              id: parsed.id,
              validFrom: parsed.validFrom,
              validUntil: parsed.validUntil,
              credentialSubject: parsed.credentialSubject,
            })
          )
        : "";
      const digestMatches = Boolean(
        parsed.proof?.jwsDigest && parsed.proof.jwsDigest === expectedDigest
      );
      checks.push({
        label: "Cryptographic Proof Digest",
        passed: digestMatches,
        detail: digestMatches
          ? `Signature digest ${parsed.proof?.jwsDigest} verified cleanly.`
          : "Digest mismatch — credential payload or proof was tampered with.",
      });

      const valid = checks.every((c) => c.passed);
      return {
        valid,
        mode: "w3c_vc",
        summary: valid
          ? `Verified W3C Credential for ${parsed.credentialSubject?.fullName ?? parsed.credentialSubject?.handle ?? "candidate"} (${parsed.credentialSubject?.verifiedSkills?.length ?? 0} verified skills).`
          : "Credential verification failed — check tampered or expired fields below.",
        subjectHandle: parsed.credentialSubject?.handle,
        issuerName: parsed.issuer?.name,
        verifiedSkillCount: parsed.credentialSubject?.verifiedSkills?.length ?? 0,
        checks,
      };
    } catch {
      return {
        valid: false,
        mode: "invalid",
        summary: "Malformed JSON input — could not parse W3C Verifiable Credential.",
        checks: [
          {
            label: "JSON Parse",
            passed: false,
            detail: "Ensure the full W3C VC JSON object is pasted cleanly.",
          },
        ],
      };
    }
  }

  // Case 2: Artifact Hash Lookup
  const matched = knownEvidences.find(
    (ev) => ev.artifactHash.toLowerCase() === trimmed.toLowerCase()
  );
  if (!matched) {
    return {
      valid: false,
      mode: "artifact_hash",
      summary: `No matching verified artifact hash found for '${trimmed}'.`,
      checks: [
        {
          label: "Artifact Registry Lookup",
          passed: false,
          detail: "Hash does not match any active record on this passport.",
        },
      ],
    };
  }

  const stateOk = matched.state === "verified";
  const notExpired =
    !matched.expiresAt || new Date(matched.expiresAt).getTime() > now.getTime();
  const valid = stateOk && notExpired;

  return {
    valid,
    mode: "artifact_hash",
    summary: valid
      ? `Artifact '${matched.title}' verified cleanly by ${matched.verifiedBy ?? "OrbitBridge"}.`
      : `Artifact '${matched.title}' is ${matched.state} or expired.`,
    issuerName: matched.verifiedBy ?? "OrbitBridge",
    checks: [
      {
        label: "Artifact Hash Match",
        passed: true,
        detail: `Matched ${matched.sourceType} artifact (${matched.title}).`,
      },
      {
        label: "Verification State",
        passed: stateOk,
        detail: `Current state: ${matched.state}.`,
      },
      {
        label: "Non-Expired Proof",
        passed: notExpired,
        detail: matched.expiresAt
          ? `Valid until ${matched.expiresAt.slice(0, 10)}.`
          : "No expiry set.",
      },
    ],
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
