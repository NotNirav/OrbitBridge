export function getSupabaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
}

export function getSupabaseAnonKey(): string {
  return (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();
}

export function getSupabaseServiceRoleKey(): string {
  return (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
}

export function isSupabaseConfigured(): boolean {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();
  if (!url || !anonKey) return false;
  if (
    url.includes("your-project-id") ||
    anonKey.includes("placeholder") ||
    !url.startsWith("https://")
  ) {
    return false;
  }
  return true;
}

export function isServiceRoleConfigured(): boolean {
  const serviceKey = getSupabaseServiceRoleKey();
  return (
    isSupabaseConfigured() &&
    Boolean(serviceKey) &&
    !serviceKey.includes("placeholder")
  );
}
