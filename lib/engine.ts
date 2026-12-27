import "server-only";
import { matchesKeyword, type IncomingComment } from "./core";
import { db, getSettings, must, type CommentRow } from "./db";
import { getAccount, MetaRefused, recentComments, sendPrivateReply, type Account } from "./meta";

const BATCH = 20;

/** Saves comments once each. A comment we already know is left untouched. */
export async function saveComments(comments: IncomingComment[], source: CommentRow["source"]) {
  if (comments.length === 0) return;
  const settings = await getSettings();
  const rows = comments.map((comment) => {
    const matched = settings.active_since !== null && matchesKeyword(comment.text, settings.keyword);
    return {
      comment_id: comment.id,
      source,
      username: comment.username,
      comment_text: comment.text.slice(0, 500),
      status: matched ? "queued" : "ignored",
      detail: matched ? null : settings.active_since ? "No keyword" : "The test was off",
    };
  });
  // Two copies in one batch would make the database refuse the whole batch.
  const unique = [...new Map(rows.map((row) => [row.comment_id, row])).values()];
  must(
    await db()
      .from("dm_test_comments")
      .upsert(unique, { onConflict: "comment_id", ignoreDuplicates: true }),
  );
}

async function setStatus(commentId: string, status: CommentRow["status"], detail: string | null) {
  must(
    await db()
      .from("dm_test_comments")
      .update({ status, detail, updated_at: new Date().toISOString() })
      .eq("comment_id", commentId),
  );
}

/** Sends waiting DMs. Safe to run twice at once: each comment is claimed first. */
export async function sendQueued(account?: Account) {
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60_000).toISOString();
  must(
    await db()
      .from("dm_test_comments")
      .update({ status: "unknown", detail: "Stopped while sending. Not sent again, to avoid a double DM." })
      .eq("status", "sending")
      .lt("updated_at", fiveMinutesAgo),
  );

  const settings = await getSettings();
  if (!settings.active_since) return;

  const waiting = must(
    await db().from("dm_test_comments").select("comment_id, username").eq("status", "queued")
      .order("received_at").limit(BATCH),
  ) as Pick<CommentRow, "comment_id" | "username">[];
  if (waiting.length === 0) return;

  const from = account ?? (await getAccount());

  for (const { comment_id: id, username } of waiting) {
    const claimed = must(
      await db()
        .from("dm_test_comments")
        .update({ status: "sending", updated_at: new Date().toISOString() })
        .eq("comment_id", id)
        .eq("status", "queued")
        .select("comment_id"),
    ) as unknown[];
    if (claimed.length === 0) continue;

    if (username && username === from.username) {
      await setStatus(id, "ignored", "Your own comment");
      continue;
    }

    let outcome: [CommentRow["status"], string | null] = ["sent", null];
    try {
      await sendPrivateReply(from.id, id, settings.message);
    } catch (error) {
      const text = error instanceof Error ? error.message : "Unknown error";
      outcome = error instanceof MetaRefused
        ? ["failed", text]
        : ["unknown", `No clear answer from Meta. Not sent again, to avoid a double DM. ${text}`];
    }
    await setStatus(id, ...outcome);
  }
}

/** The backup way: ask Meta for new comments instead of waiting to be told. */
export async function checkForComments(): Promise<number> {
  const { active_since } = await getSettings();
  if (!active_since) throw new Error("Turn the test on first.");
  const account = await getAccount();
  const comments = await recentComments(account.id, new Date(active_since));
  await saveComments(comments, "check");
  await sendQueued(account);
  return comments.length;
}
