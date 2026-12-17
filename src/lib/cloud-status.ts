// True once this project has its own backend settings; screens that need accounts say so instead of failing.
export function cloudConnected(): boolean {
  const env = import.meta.env as unknown as Record<string, string | undefined>;
  if (env["VITE_SUPABASE_URL"] && env["VITE_SUPABASE_PUBLISHABLE_KEY"]) return true;
  return typeof process !== "undefined" && Boolean(process.env?.["SUPABASE_URL"] && process.env?.["SUPABASE_PUBLISHABLE_KEY"]);
}
/** Device-only learner used while accounts are not connected; holds no cloud identity. */
export const DEMO_ACCOUNT_ID = "demo-local";
