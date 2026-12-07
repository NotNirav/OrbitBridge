import { NextResponse } from "next/server";
import { z } from "zod";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { PERSONA_COOKIE_NAME } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Provide valid email and password (min 6 chars).", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { error } = await supabase.auth.signInWithPassword({
          email: parsed.data.email,
          password: parsed.data.password,
        });
        if (error) {
          return NextResponse.json({ error: error.message }, { status: 401 });
        }
      }
    }

    const store = getStore();
    const matched = store.profiles.find(
      (p) => p.email.toLowerCase() === parsed.data.email.toLowerCase()
    );
    const profile = matched ?? store.profiles[4]; // fallback to Aarav if email not in demo list

    recordAuditEvent({
      tenantId: profile.tenantId,
      actorId: profile.id,
      actorRole: profile.role,
      action: "USER_LOGGED_IN",
      entityType: "profiles",
      entityId: profile.id,
      payload: { email: parsed.data.email, supabaseLive: isSupabaseConfigured() },
    });

    const landingHref =
      profile.role === "student"
        ? "/student"
        : profile.role === "industry_admin" || profile.role === "recruiter"
          ? "/industry"
          : "/admin";

    const response = NextResponse.json({
      ok: true,
      profile,
      landingHref,
      mode: isSupabaseConfigured() ? "supabase" : "hybrid_demo",
    });

    response.cookies.set(PERSONA_COOKIE_NAME, profile.id, {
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
