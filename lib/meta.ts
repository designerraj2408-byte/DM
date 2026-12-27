import "server-only";
import { parseComment, type IncomingComment } from "./core";
import { env } from "./config";

// The override exists so tests can use a pretend Meta. It never works in production.
const base =
  (process.env.NODE_ENV !== "production" && process.env.FAKE_META_URL) ||
  "https://graph.facebook.com/v27.0";

export type Account = { id: string; username: string | null };

/** Meta answered and said no. Any other error means we do not know what happened. */
export class MetaRefused extends Error {}

async function call(path: string, body?: unknown): Promise<Record<string, unknown>> {
  const response = await fetch(base + path, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      Authorization: `Bearer ${env("IG_ACCESS_TOKEN")}`,
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const json = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (response.ok) return json;

  const error = (json.error ?? {}) as { message?: string; code?: number };
  const text = `${error.message ?? "No reason given"} (code ${error.code ?? response.status})`;
  // A server fault at Meta may still have delivered the message.
  if (response.status >= 500) throw new Error(text);
  throw new MetaRefused(text);
}

export async function getAccount(): Promise<Account> {
  const fixedId = env("IG_ACCOUNT_ID");
  if (fixedId) {
    const found = await call(`/${encodeURIComponent(fixedId)}?fields=id,username`);
    return { id: fixedId, username: (found.username as string) ?? null };
  }
  const found = await call("/me/assigned_instagram_accounts?fields=id,username");
  const accounts = (found.data ?? []) as Account[];
  if (accounts.length !== 1) {
    throw new MetaRefused(
      `This token can see ${accounts.length} Instagram accounts. Set IG_ACCOUNT_ID to the one you want.`,
    );
  }
  return accounts[0];
}

export async function subscribeToComments(accountId: string): Promise<void> {
  await call(`/${encodeURIComponent(accountId)}/subscribed_apps`, { subscribed_fields: "comments" });
}

export async function sendPrivateReply(accountId: string, commentId: string, text: string) {
  await call(`/${encodeURIComponent(accountId)}/messages`, {
    recipient: { comment_id: commentId },
    message: { text },
  });
}

/** Newest comments on the 10 newest posts, made after the given moment. */
export async function recentComments(accountId: string, since: Date): Promise<IncomingComment[]> {
  const media = await call(`/${encodeURIComponent(accountId)}/media?fields=id&limit=10`);
  const lists = await Promise.all(
    ((media.data ?? []) as { id: string }[]).map((post) =>
      call(`/${encodeURIComponent(post.id)}/comments?fields=id,text,username,timestamp,from&limit=50`),
    ),
  );
  return lists
    .flatMap((found) => (found.data ?? []) as { timestamp?: string }[])
    .filter((raw) => raw.timestamp && new Date(raw.timestamp) >= since)
    .map(parseComment)
    .filter((comment) => comment !== null);
}
