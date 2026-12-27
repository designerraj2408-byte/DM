import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./config";

export type Settings = { keyword: string; message: string; active_since: string | null };
export type CommentRow = {
  comment_id: string;
  source: "webhook" | "check";
  username: string | null;
  comment_text: string;
  status: "ignored" | "queued" | "sending" | "sent" | "failed" | "unknown";
  detail: string | null;
  received_at: string;
};

let client: SupabaseClient | undefined;

export function db(): SupabaseClient {
  return (client ??= createClient(env("SUPABASE_URL"), env("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  }));
}

/** Supabase returns errors instead of throwing them; this makes sure none is missed. */
export function must<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(`Database: ${result.error.message}`);
  return result.data;
}

export async function getSettings(): Promise<Settings> {
  return must(
    await db().from("dm_test_settings").select("keyword, message, active_since").eq("id", 1).single(),
  ) as Settings;
}
