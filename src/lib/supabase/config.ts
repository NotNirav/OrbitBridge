export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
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
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  return (
    isSupabaseConfigured() &&
    Boolean(serviceKey) &&
    !serviceKey.includes("placeholder")
  );
}
