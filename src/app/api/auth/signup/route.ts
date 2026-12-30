import { NextResponse } from "next/server";
import { z } from "zod";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { PERSONA_COOKIE_NAME } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { slugifyHandle } from "@/lib/utils";
import type { Profile } from "@/lib/engines/types";

const SignupSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  tenantId: z.string().min(1),
  role: z.enum(["student", "tp_officer", "industry_admin"]),
  branch: z.string().optional(),
  githubUsername: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = SignupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid signup inputs", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { error } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: {
            data: {
              full_name: parsed.data.fullName,
              tenant_id: parsed.data.tenantId,
              role: parsed.data.role,
            },
          },
        });
        if (error) {
          return NextResponse.json({ error: error.message }, { status: 400 });
        }
      }
    }

    const store = getStore();
    const id = `usr-${Date.now()}`;
    const newProfile: Profile = {
      id,
      tenantId: parsed.data.tenantId,
      role: parsed.data.role,
      fullName: parsed.data.fullName,
      handle: `${slugifyHandle(parsed.data.fullName)}-${id.slice(-4)}`,
      email: parsed.data.email,
      branch: parsed.data.branch ?? (parsed.data.role === "student" ? "CSE" : undefined),
      batchYear: parsed.data.role === "student" ? 2027 : undefined,
      cgpa: parsed.data.role === "student" ? 8.2 : undefined,
      backlogs: 0,
      gender: "Female",
      category: "General",
      collegeTier: parsed.data.tenantId === "tenant-horizon" ? "Tier-2" : "Tier-1",
      githubUsername: parsed.data.githubUsername,
      targetRole: parsed.data.role === "student" ? "Systems & Cloud Engineer" : "Ecosystem Operator",
      isMinor: false,
      isPublicPassport: parsed.data.role === "student",
    };

    store.profiles.push(newProfile);

    if (parsed.data.role === "student") {
      store.consentRecords.push({
        id: `con-${id}-1`,
        tenantId: newProfile.tenantId,
        studentId: newProfile.id,
        purposeKey: "github_ingestion",
        purposeTitle: "Public GitHub Repository Ingestion",
        noticeText: "DPDP Purpose Notice: OrbitBridge reads public repo metadata strictly for skill proof.",
        granted: true,
        updatedAt: new Date().toISOString(),
      });
    }

    recordAuditEvent({
      tenantId: newProfile.tenantId,
      actorId: newProfile.id,
      actorRole: newProfile.role,
      action: "USER_SIGNED_UP",
      entityType: "profiles",
      entityId: newProfile.id,
      payload: { email: newProfile.email, role: newProfile.role },
    });

    const landingHref =
      newProfile.role === "student"
        ? "/student"
        : newProfile.role === "industry_admin"
          ? "/industry"
          : "/admin";

    const response = NextResponse.json({
      ok: true,
      profile: newProfile,
      landingHref,
    });

    response.cookies.set(PERSONA_COOKIE_NAME, newProfile.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
