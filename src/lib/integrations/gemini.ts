import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import type { CodeDefenseQuestion, HelpdeskTicket } from "@/lib/engines/types";

function getGeminiApiKey(): string {
  return (process.env.GEMINI_API_KEY ?? "").trim();
}

function isGeminiConfigured(): boolean {
  const key = getGeminiApiKey();
  return Boolean(key) && !key.includes("placeholder");
}

async function generateGeminiJson<T>(
  prompt: string,
  schema: z.ZodType<T>
): Promise<T | null> {
  if (!isGeminiConfigured()) return null;
  try {
    const ai = new GoogleGenAI({ apiKey: getGeminiApiKey() });
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });
    const text = response.text;
    if (!text) return null;
    const parsed = JSON.parse(text);
    const validated = schema.safeParse(parsed);
    return validated.success ? validated.data : null;
  } catch {
    return null;
  }
}

const DefenseQuestionsSchema = z.object({
  questions: z.array(
    z.object({
      id: z.string(),
      prompt: z.string(),
      focusArea: z.string(),
      expectedKeywords: z.array(z.string()),
    })
  ).min(3),
});

export async function generateCodeDefenseQuestions(input: {
  skillName: string;
  repoName: string;
  codeSnippet: string;
}): Promise<{ questions: CodeDefenseQuestion[]; engine: "gemini" | "deterministic" }> {
  const aiResult = await generateGeminiJson(
    `You are an engineering verifier conducting an authorship Code Defense (never an AI detector). Generate exactly 3 concise technical defense questions based on this repository "${input.repoName}" for skill "${input.skillName}":\n\n${input.codeSnippet}\n\nReturn JSON {"questions":[{"id":"q1","prompt":"...","focusArea":"...","expectedKeywords":["..."]}]}`,
    DefenseQuestionsSchema
  );

  if (aiResult) {
    return { questions: aiResult.questions.slice(0, 3), engine: "gemini" };
  }

  return {
    engine: "deterministic",
    questions: [
      {
        id: "q1",
        prompt: `In ${input.repoName}, why should tenant or context boundaries be validated before executing downstream logic?`,
        focusArea: "Boundary Validation & Isolation",
        expectedKeywords: ["tenant", "validate", "error", "isolation", "boundary", "fail"],
      },
      {
        id: "q2",
        prompt: `How would you make this ${input.skillName} implementation safe against duplicate retries or concurrent requests?`,
        focusArea: "Concurrency & Idempotency",
        expectedKeywords: ["idempotent", "key", "transaction", "lock", "retry", "atomic"],
      },
      {
        id: "q3",
        prompt: `What automated test case or edge condition would you add first to catch silent regressions in ${input.repoName}?`,
        focusArea: "Testing & Reliability",
        expectedKeywords: ["test", "null", "empty", "timeout", "assert", "edge"],
      },
    ],
  };
}

const DefenseEvalSchema = z.object({
  evaluations: z.array(
    z.object({
      questionId: z.string(),
      score: z.number().min(0).max(100),
      feedback: z.string(),
    })
  ),
});

export async function evaluateCodeDefenseAnswers(input: {
  skillName: string;
  questions: CodeDefenseQuestion[];
  answers: Array<{ questionId: string; answer: string }>;
}): Promise<{
  evaluations: Array<{ questionId: string; answer: string; score: number; feedback: string }>;
  overallScore: number;
  passed: boolean;
  engine: "gemini" | "deterministic";
}> {
  const aiResult = await generateGeminiJson(
    `Evaluate these 3 engineering Code Defense responses for "${input.skillName}". Score each 0-100 fairly based on technical reasoning.\nQuestions: ${JSON.stringify(input.questions)}\nAnswers: ${JSON.stringify(input.answers)}\nReturn JSON {"evaluations":[{"questionId":"q1","score":85,"feedback":"..."}]}`,
    DefenseEvalSchema
  );

  if (aiResult && aiResult.evaluations.length === input.questions.length) {
    const merged = input.questions.map((q) => {
      const ans = input.answers.find((a) => a.questionId === q.id)?.answer ?? "";
      const ev = aiResult.evaluations.find((e) => e.questionId === q.id);
      return {
        questionId: q.id,
        answer: ans,
        score: Math.round(ev?.score ?? 75),
        feedback: ev?.feedback ?? "Evaluated by Gemini verifier.",
      };
    });
    const overallScore = Math.round(
      merged.reduce((s, m) => s + m.score, 0) / merged.length
    );
    return {
      evaluations: merged,
      overallScore,
      passed: overallScore >= 70,
      engine: "gemini",
    };
  }

  // Deterministic keyword + depth rubric fallback
  const merged = input.questions.map((q) => {
    const ans = (
      input.answers.find((a) => a.questionId === q.id)?.answer ?? ""
    ).trim();
    const lower = ans.toLowerCase();
    const hits = q.expectedKeywords.filter((kw) =>
      lower.includes(kw.toLowerCase())
    ).length;
    const wordCount = ans.split(/\s+/).filter(Boolean).length;
    const score =
      wordCount < 4
        ? 35
        : Math.min(96, 58 + hits * 10 + Math.min(18, wordCount));
    const feedback =
      score >= 70
        ? `Strong reasoning on ${q.focusArea} (${hits} domain concepts identified).`
        : `Expand on ${q.focusArea} (consider ${q.expectedKeywords.slice(0, 3).join(", ")}).`;
    return {
      questionId: q.id,
      answer: ans,
      score,
      feedback,
    };
  });

  const overallScore = Math.round(
    merged.reduce((s, m) => s + m.score, 0) / merged.length
  );

  return {
    evaluations: merged,
    overallScore,
    passed: overallScore >= 70,
    engine: "deterministic",
  };
}

const StudyCopilotSchema = z.object({
  summary: z.string(),
  flashcards: z.array(z.object({ front: z.string(), back: z.string() })).min(3),
  vivaQuestions: z.array(z.string()).min(3),
});

export async function runStudyCopilot(input: {
  courseCode: string;
  notesText: string;
}): Promise<{
  summary: string;
  flashcards: Array<{ front: string; back: string }>;
  vivaQuestions: string[];
  engine: "gemini" | "deterministic";
}> {
  const aiResult = await generateGeminiJson(
    `Create grounded study notes, 3 spaced-repetition flashcards, and 3 viva questions for course ${input.courseCode} from:\n${input.notesText}\nReturn JSON {"summary":"...","flashcards":[{"front":"...","back":"..."}],"vivaQuestions":["..."]}`,
    StudyCopilotSchema
  );

  if (aiResult) {
    return { ...aiResult, engine: "gemini" };
  }

  const sentences = input.notesText
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);
  const keyTopic = sentences[0] ?? `${input.courseCode} Core Architecture & Lab Principles`;

  return {
    engine: "deterministic",
    summary: `Grounded Synthesis (${input.courseCode}): ${sentences.slice(0, 3).join(". ") || keyTopic}. Focus on empirical verification, boundary edge cases, and reproducible lab outputs for your Evidence Vault.`,
    flashcards: [
      {
        front: `${input.courseCode}: Primary Failure Mode`,
        back: sentences[0] ?? "Validate invariants and boundary conditions before committing state.",
      },
      {
        front: `${input.courseCode}: Verification Method`,
        back: sentences[1] ?? "Measure baseline vs optimized output with reproducible lab artifacts.",
      },
      {
        front: `${input.courseCode}: Industry Application`,
        back: "Translating lab deliverables into verified Skill DNA proofs and micro-bounty readiness.",
      },
    ],
    vivaQuestions: [
      `Walk through the core assumptions behind ${input.courseCode} and what happens when inputs violate them.`,
      "What trade-offs did you measure between performance, cost, and reliability in this lab?",
      "How would you verify this result independently so an industry reviewer can trust it?",
    ],
  };
}

export function triageHelpdeskTicketDeterministic(input: {
  title: string;
  description: string;
}): {
  category: HelpdeskTicket["category"];
  priority: HelpdeskTicket["priority"];
  aiTriageSummary: string;
  slaHours: number;
} {
  const text = `${input.title} ${input.description}`.toLowerCase();
  let category: HelpdeskTicket["category"] = "IT & Network";
  if (text.includes("hostel") || text.includes("room") || text.includes("power") || text.includes("water")) {
    category = "Hostel & Facilities";
  } else if (text.includes("drive") || text.includes("placement") || text.includes("resume") || text.includes("appeal")) {
    category = "Placement Cell";
  } else if (text.includes("exam") || text.includes("lab") || text.includes("license") || text.includes("solidworks")) {
    category = "Academics & Exams";
  }

  const urgent = text.includes("urgent") || text.includes("down") || text.includes("expiring") || text.includes("blocked");
  const priority: HelpdeskTicket["priority"] = urgent ? "urgent" : text.includes("fail") || text.includes("error") ? "high" : "medium";
  const slaHours = priority === "urgent" ? 2 : priority === "high" ? 4 : 12;

  return {
    category,
    priority,
    slaHours,
    aiTriageSummary: `Auto-triaged to ${category} (${priority.toUpperCase()} priority, ${slaHours}h SLA). Recommended first action: assign specialist and verify resource dependency.`,
  };
}

const InterviewSchema = z.object({
  feedback: z.string(),
  score: z.number().min(0).max(100),
  followUpQuestion: z.string(),
});

export async function evaluateMockInterviewAnswer(input: {
  targetRole: string;
  question: string;
  answer: string;
}): Promise<{
  feedback: string;
  score: number;
  followUpQuestion: string;
  engine: "gemini" | "deterministic";
}> {
  const aiResult = await generateGeminiJson(
    `You are a technical interviewer for "${input.targetRole}". Question: "${input.question}". Candidate Answer: "${input.answer}". Score 0-100, give concise constructive feedback, and 1 follow-up question. Return JSON {"feedback":"...","score":85,"followUpQuestion":"..."}`,
    InterviewSchema
  );

  if (aiResult) {
    return { ...aiResult, engine: "gemini" };
  }

  const words = input.answer.trim().split(/\s+/).filter(Boolean).length;
  const score = words < 6 ? 52 : Math.min(94, 68 + Math.min(26, words));
  return {
    engine: "deterministic",
    score,
    feedback:
      score >= 75
        ? `Clear, structured response aligned with ${input.targetRole} expectations. Mention concrete latency/reliability metrics to push above 90.`
        : `Good start — strengthen your answer with concrete architecture trade-offs and measurable outcomes.`,
    followUpQuestion: `How would you monitor and debug a production failure in that ${input.targetRole} component under 5x traffic spike?`,
  };
}
