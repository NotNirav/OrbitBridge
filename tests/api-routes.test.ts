import { describe, it, expect, vi } from "vitest";

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => undefined,
    set: () => {},
  }),
}));

import {
  GET as getAuditCheck,
  POST as postAuditCheck,
} from "@/app/api/governance/audit-check/route";
import { POST as runSimulator } from "@/app/api/simulator/run/route";
import { POST as runAgent } from "@/app/api/agents/run/route";
import { POST as reviewAgent } from "@/app/api/agents/review/route";
import { GET as getTalent } from "@/app/api/industry/talent/route";
import { GET as getPassport } from "@/app/api/passport/[handle]/route";

describe("API Route Handlers — End-to-End Workflows & Invalid Input Guards", () => {
  it("GET /api/governance/audit-check returns intact SHA-256 chain and zero RLS leaks", async () => {
    const res = await getAuditCheck();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.hashChain.valid).toBe(true);
    expect(json.rlsIsolation.passed).toBe(true);
  });

  it("POST /api/governance/audit-check detects simulated tampering and rejects malformed JSON with 400", async () => {
    const tamperRes = await postAuditCheck(
      new Request("http://localhost/api/governance/audit-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ simulateTamper: true }),
      })
    );
    expect(tamperRes.status).toBe(200);
    const tamperJson = await tamperRes.json();
    expect(tamperJson.ok).toBe(false);
    expect(tamperJson.hashChain.valid).toBe(false);

    const badRes = await postAuditCheck(
      new Request("http://localhost/api/governance/audit-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{invalid-json",
      })
    );
    expect(badRes.status).toBe(400);
  });

  it("POST /api/simulator/run evaluates valid fairness policies and rejects out-of-range CGPA / malformed JSON", async () => {
    const okRes = await runSimulator(
      new Request("http://localhost/api/simulator/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          minCgpa: 7.0,
          maxBacklogs: 0,
          requireVerifiedSkill: true,
          requiredSkillId: "sk-ts",
          simulateTwoWeekBootcampLiftPct: 40,
        }),
      })
    );
    expect(okRes.status).toBe(200);
    const okJson = await okRes.json();
    expect(okJson.ok).toBe(true);
    expect(okJson.result.dimensions.length).toBeGreaterThanOrEqual(2);

    const badRangeRes = await runSimulator(
      new Request("http://localhost/api/simulator/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          minCgpa: 15,
          maxBacklogs: -1,
          requireVerifiedSkill: true,
          requiredSkillId: "sk-ts",
          simulateTwoWeekBootcampLiftPct: 200,
        }),
      })
    );
    expect(badRangeRes.status).toBe(400);

    const malformedRes = await runSimulator(
      new Request("http://localhost/api/simulator/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "not-json",
      })
    );
    expect(malformedRes.status).toBe(400);
  });

  it("POST /api/agents/run & /api/agents/review enforce mandatory human-in-the-loop review", async () => {
    const runRes = await runAgent(
      new Request("http://localhost/api/agents/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentType: "jd_demand_profiler" }),
      })
    );
    expect(runRes.status).toBe(200);
    const runJson = await runRes.json();
    expect(runJson.proposal.status).toBe("pending_human_review");

    // Reject review without meaningful human note
    const shortNoteRes = await reviewAgent(
      new Request("http://localhost/api/agents/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proposalId: runJson.proposal.id,
          decision: "approved",
          reviewNote: "ok",
        }),
      })
    );
    expect(shortNoteRes.status).toBe(400);

    // Accept explicit human review note
    const approveRes = await reviewAgent(
      new Request("http://localhost/api/agents/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proposalId: runJson.proposal.id,
          decision: "approved",
          reviewNote: "Verified against upcoming campus placement schedule.",
        }),
      })
    );
    expect(approveRes.status).toBe(200);
    const approveJson = await approveRes.json();
    expect(approveJson.proposal.status).toBe("approved");
  });

  it("GET /api/industry/talent clamps invalid minCgpa query params safely", async () => {
    const res = await getTalent(
      new Request("http://localhost/api/industry/talent?skills=sk-ts&minCgpa=not-a-number")
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(Array.isArray(json.matches)).toBe(true);
  });

  it("GET /api/passport/[handle] returns 200 for public student passport and 404 for unknown handle", async () => {
    const okRes = await getPassport(
      new Request("http://localhost/api/passport/aarav-sharma"),
      { params: Promise.resolve({ handle: "aarav-sharma" }) }
    );
    expect(okRes.status).toBe(200);
    const okJson = await okRes.json();
    expect(okJson.profile.handle).toBe("aarav-sharma");
    expect(okJson.auditChainValid).toBe(true);

    const missingRes = await getPassport(
      new Request("http://localhost/api/passport/non-existent-handle-xyz"),
      { params: Promise.resolve({ handle: "non-existent-handle-xyz" }) }
    );
    expect(missingRes.status).toBe(404);
  });
});
