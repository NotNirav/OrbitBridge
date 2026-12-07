import { describe, it, expect } from "vitest";
import {
  buildW3CVerifiableCredential,
  evaluateSkillExpiries,
  transitionSkillStatus,
  verifyCredentialPayload,
} from "@/lib/engines/skill-graph";
import type { SkillEvidence, SkillTaxonomyItem, StudentSkill } from "@/lib/engines/types";

const baseSkill: StudentSkill = {
  id: "ss-1",
  tenantId: "tenant-apex",
  studentId: "stu-1",
  skillId: "sk-cad",
  skillName: "SolidWorks & FEA CAD Design",
  domain: "Mechanical",
  status: "claimed",
  proficiency: 80,
  defended: false,
  evidenceIds: [],
};

describe("Evidence-Gated Skill Graph Engine", () => {
  it("blocks transitioning to verified without active verified evidence", () => {
    expect(() =>
      transitionSkillStatus(baseSkill, "verified", [])
    ).toThrow(/Evidence-Gating Violation/);
  });

  it("blocks transitioning to verified when evidence is expired", () => {
    const expiredEv: SkillEvidence = {
      id: "ev-expired",
      tenantId: "tenant-apex",
      studentId: "stu-1",
      skillId: "sk-cad",
      sourceType: "cad_portfolio",
      title: "Old CAD Report",
      description: "Expired",
      proofUrl: "https://orbitbridge.app/ev-expired",
      artifactHash: "abc",
      state: "verified",
      createdAt: "2023-01-01T00:00:00.000Z",
      expiresAt: "2024-01-01T00:00:00.000Z",
    };

    expect(() =>
      transitionSkillStatus(baseSkill, "verified", [expiredEv], new Date("2026-06-01"))
    ).toThrow(/Evidence-Gating Violation/);
  });

  it("allows verifying non-CS CAD/lab portfolio evidence and emits valid W3C VC JSON", () => {
    const validEv: SkillEvidence = {
      id: "ev-cad-1",
      tenantId: "tenant-apex",
      studentId: "stu-1",
      skillId: "sk-cad",
      sourceType: "cad_portfolio",
      title: "Drone Chassis FEA",
      description: "2.4x safety factor",
      proofUrl: "https://orbitbridge.app/ev-cad-1",
      artifactHash: "sha256-cad",
      state: "verified",
      createdAt: "2026-10-01T00:00:00.000Z",
      expiresAt: "2027-10-01T00:00:00.000Z",
    };

    const verified = transitionSkillStatus(
      baseSkill,
      "verified",
      [validEv],
      new Date("2026-11-01")
    );
    expect(verified.status).toBe("verified");
    expect(verified.evidenceIds).toContain("ev-cad-1");

    const taxonomy: SkillTaxonomyItem[] = [
      {
        id: "sk-cad",
        name: "SolidWorks & FEA CAD Design",
        domain: "Mechanical",
        escoUri: "http://data.europa.eu/esco/skill/cad-fea",
        onetCode: "17-2141.00",
        nsqfLevel: 6,
        prerequisites: [],
      },
    ];

    const vc = buildW3CVerifiableCredential({
      studentId: "stu-1",
      fullName: "Meera Nair",
      handle: "meera-nair",
      tenantName: "Apex Institute of Technology",
      skills: [verified],
      evidences: [validEv],
      taxonomy,
      issuedAt: "2026-11-01T00:00:00.000Z",
    });

    expect(vc["@context"]).toContain("https://www.w3.org/ns/credentials/v2");
    expect(vc.credentialSubject.verifiedSkills).toHaveLength(1);
    expect(vc.credentialSubject.verifiedSkills[0].escoUri).toContain("esco/skill/cad-fea");
  });

  it("automatically transitions verified skills past expiresAt to expired", () => {
    const expiredSkill: StudentSkill = {
      ...baseSkill,
      status: "verified",
      expiresAt: "2025-01-01T00:00:00.000Z",
    };
    const updated = evaluateSkillExpiries([expiredSkill], [], new Date("2026-01-01"));
    expect(updated[0].status).toBe("expired");
  });

  it("verifies valid W3C VC JSON, rejects 1-char tamper, and verifies artifact hashes", () => {
    const validEv: SkillEvidence = {
      id: "ev-cad-2",
      tenantId: "tenant-apex",
      studentId: "stu-1",
      skillId: "sk-cad",
      sourceType: "cad_portfolio",
      title: "Drone Chassis FEA",
      description: "2.4x safety factor",
      proofUrl: "https://orbitbridge.app/ev-cad-2",
      artifactHash: "sha256-cad-verify",
      state: "verified",
      verifiedBy: "OrbitBridge Verifier",
      createdAt: "2026-10-01T00:00:00.000Z",
      expiresAt: "2027-10-01T00:00:00.000Z",
    };
    const verified = transitionSkillStatus(
      baseSkill,
      "verified",
      [validEv],
      new Date("2026-11-01")
    );
    const vc = buildW3CVerifiableCredential({
      studentId: "stu-1",
      fullName: "Meera Nair",
      handle: "meera-nair",
      tenantName: "Apex Institute of Technology",
      skills: [verified],
      evidences: [validEv],
      taxonomy: [],
      issuedAt: "2026-11-01T00:00:00.000Z",
      validUntil: "2027-11-01T00:00:00.000Z",
    });

    const passCheck = verifyCredentialPayload(
      JSON.stringify(vc),
      [validEv],
      new Date("2026-12-01")
    );
    expect(passCheck.valid).toBe(true);
    expect(passCheck.mode).toBe("w3c_vc");

    // 1-char tamper in digest
    const tampered = structuredClone(vc);
    tampered.proof.jwsDigest = `${tampered.proof.jwsDigest}x`;
    const failCheck = verifyCredentialPayload(
      JSON.stringify(tampered),
      [validEv],
      new Date("2026-12-01")
    );
    expect(failCheck.valid).toBe(false);

    // Expired credential check
    const expiredCheck = verifyCredentialPayload(
      JSON.stringify(vc),
      [validEv],
      new Date("2028-01-01")
    );
    expect(expiredCheck.valid).toBe(false);

    // Artifact hash lookup
    const hashCheck = verifyCredentialPayload(
      "sha256-cad-verify",
      [validEv],
      new Date("2026-12-01")
    );
    expect(hashCheck.valid).toBe(true);
    expect(hashCheck.mode).toBe("artifact_hash");
  });
});
