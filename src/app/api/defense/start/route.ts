import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore } from "@/lib/data/store";
import { generateCodeDefenseQuestions } from "@/lib/integrations/gemini";
import { ingestGitHubProfile } from "@/lib/integrations/github";
import { checkRateLimit } from "@/lib/security/rate-limit";

const StartDefenseSchema = z.object({
  skillId: z.string().min(1),
  repoName: z.string().optional(),
  codeSnippet: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const session = await getActiveSession();
    const rl = checkRateLimit(`def-start:${session.profile.id}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    const body = await request.json();
    const parsed = StartDefenseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const store = getStore();
    const tax = store.skillTaxonomy.find((t) => t.id === parsed.data.skillId);
    if (!tax) {
      return NextResponse.json({ error: "Unknown skill" }, { status: 404 });
    }

    let repoName = parsed.data.repoName ?? `${session.profile.handle}/capstone-artifact`;
    let codeSnippet = parsed.data.codeSnippet ?? "";

    if (!codeSnippet && session.profile.githubUsername) {
      const gh = await ingestGitHubProfile(session.profile.githubUsername);
      repoName = gh.codeSampleForDefense.repoName;
      codeSnippet = gh.codeSampleForDefense.snippet;
    }

    if (!codeSnippet) {
      codeSnippet = `// ${tax.name} Verification Artifact\nexport function verifyInvariant(input: { tenantId: string; payloadHash: string }) {\n  if (!input.tenantId || !input.payloadHash) throw new Error("INVARIANT_FAILED");\n  return { verified: true, skill: "${tax.name}" };\n}`;
    }

    const generated = await generateCodeDefenseQuestions({
      skillName: tax.name,
      repoName,
      codeSnippet,
    });

    return NextResponse.json({
      ok: true,
      skillId: tax.id,
      skillName: tax.name,
      repoName,
      codeSnippet,
      questions: generated.questions,
      engine: generated.engine,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to initialize Code Defense" },
      { status: 500 }
    );
  }
}
