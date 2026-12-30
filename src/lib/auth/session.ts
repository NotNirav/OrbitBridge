import { cookies } from "next/headers";
import { DEMO_PERSONAS, type DemoPersona } from "@/lib/data/seed-data";
import { getStore } from "@/lib/data/store";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Profile, Tenant } from "@/lib/engines/types";

export const PERSONA_COOKIE_NAME = "orbitbridge_persona";

export interface ActiveSession {
  mode: "supabase" | "demo_persona";
  personaId: string;
  profile: Profile;
  tenant: Tenant;
}

export async function getActiveSession(): Promise<ActiveSession> {
  const store = getStore();
  const cookieStore = await cookies();
  const cookiePersonaId = cookieStore.get(PERSONA_COOKIE_NAME)?.value;

  // 1. If a demo persona cookie is explicitly set (or Supabase is not configured), honor it seamlessly
  if (cookiePersonaId) {
    const persona = DEMO_PERSONAS.find((p) => p.id === cookiePersonaId);
    if (persona) {
      const profile =
        store.profiles.find((p) => p.id === persona.profileId) ??
        store.profiles[0];
      const tenant =
        store.tenants.find((t) => t.id === persona.tenantId) ??
        store.tenants[0];
      return {
        mode: "demo_persona",
        personaId: persona.id,
        profile,
        tenant,
      };
    }
    // Check if cookie references a newly signed-up local profile id
    const customProfile = store.profiles.find((p) => p.id === cookiePersonaId);
    if (customProfile) {
      const tenant =
        store.tenants.find((t) => t.id === customProfile.tenantId) ??
        store.tenants[0];
      return {
        mode: "demo_persona",
        personaId: customProfile.id,
        profile: customProfile,
        tenant,
      };
    }
  }

  // 2. If Supabase is configured and user has an authenticated session, resolve it
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user?.email) {
          const matched = store.profiles.find(
            (p) => p.email.toLowerCase() === user.email!.toLowerCase()
          );
          if (matched) {
            const tenant =
              store.tenants.find((t) => t.id === matched.tenantId) ??
              store.tenants[0];
            return {
              mode: "supabase",
              personaId: matched.id,
              profile: matched,
              tenant,
            };
          }
        }
      }
    } catch {
      // Fall back safely to default demo persona
    }
  }

  // 3. Default to Aarav Sharma (Student CS) so first visit is immediately interactive
  const fallback: DemoPersona = DEMO_PERSONAS[0];
  const profile =
    store.profiles.find((p) => p.id === fallback.profileId) ?? store.profiles[0];
  const tenant =
    store.tenants.find((t) => t.id === fallback.tenantId) ?? store.tenants[0];

  return {
    mode: "demo_persona",
    personaId: fallback.id,
    profile,
    tenant,
  };
}
