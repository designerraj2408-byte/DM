import "server-only";

export const REQUIRED = [
  "SUPABASE_URL",
  "SUPABASE_SECRET_KEY",
  "ADMIN_PASSWORD",
  "META_VERIFY_TOKEN",
  "META_APP_SECRET",
  "IG_ACCESS_TOKEN",
] as const;

export const env = (name: string): string => process.env[name]?.trim() ?? "";

export const missingSettings = (): string[] => REQUIRED.filter((name) => !env(name));
