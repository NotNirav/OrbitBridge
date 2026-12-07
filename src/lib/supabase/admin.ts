import { createClient } from "@supabase/supabase-js";
import { isServiceRoleConfigured } from "./config";

/**
 * Service-role client strictly for explicit administrative / seed / demo setup routes.
 * NEVER use this to bypass tenant RLS in normal user queries.
 */
export function createSupabaseAdminClient() {
  if (!isServiceRoleConfigured()) {
    return null;
  }
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
