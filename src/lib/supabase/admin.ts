import { createClient } from "@supabase/supabase-js";
import {
  getSupabaseServiceRoleKey,
  getSupabaseUrl,
  isServiceRoleConfigured,
} from "./config";

/**
 * Service-role client strictly for explicit administrative / seed / demo setup routes.
 * NEVER use this to bypass tenant RLS in normal user queries.
 */
export function createSupabaseAdminClient() {
  if (!isServiceRoleConfigured()) {
    return null;
  }
  return createClient(getSupabaseUrl(), getSupabaseServiceRoleKey(), {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
