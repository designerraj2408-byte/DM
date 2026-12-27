import { missingSettings } from "@/lib/config";
import { db, getSettings, must, type CommentRow } from "@/lib/db";
import { getAccount } from "@/lib/meta";
import { requireSession } from "@/lib/session";
import { checkNow, clearResults, logout, saveSettings, subscribe } from "./actions";
import { Submit } from "./submit";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const words: Record<CommentRow["status"], string> = {
  sent: "DM sent",
  failed: "Failed",
  unknown: "Not sure",
  queued: "Waiting",
  sending: "Sending",
  ignored: "No DM",
};

async function instagramStatus() {
  try {
    const account = await getAccount();
    return { ok: true, text: `Connected to ${account.username ? "@" + account.username : account.id}` };
  } catch (error) {
    return { ok: false, text: error instanceof Error ? error.message : "Could not connect." };
  }
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; problem?: string }>;
}) {
  await requireSession();
  const { ok, problem } = await searchParams;
  const missing = missingSettings();
  const [settings, comments, instagram] = await Promise.all([
    getSettings(),
    db().from("dm_test_comments").select("*").order("received_at", { ascending: false }).limit(50)
      .then((result) => must(result) as CommentRow[]),
    missing.includes("IG_ACCESS_TOKEN")
      ? { ok: false, text: "Not connected yet. IG_ACCESS_TOKEN is missing." }
      : instagramStatus(),
  ]);

  return (
    <>
      <header>
        <h1>Comment to DM test</h1>
        <form action={logout}><Submit quiet>Log out</Submit></form>
      </header>

      {ok && <p className="note good" role="status">{ok}</p>}
      {problem && <p className="note bad" role="alert">{problem}</p>}
      {missing.length > 0 && (
        <p className="note bad">Still missing in Vercel: {missing.join(", ")}. Add them, then deploy again.</p>
      )}

      <section className="card">
        <h2>Instagram</h2>
        <p className={instagram.ok ? "good-text" : "bad-text"}>{instagram.text}</p>
        <div className="row">
          <form action={subscribe}><Submit quiet>Turn on comment notifications</Submit></form>
          <form action={checkNow}><Submit quiet>Check for comments now</Submit></form>
        </div>
        <p className="hint">
          If comments don’t arrive by themselves, use “Check for comments now”. It looks at your 10 newest posts.
        </p>
      </section>

      <form action={saveSettings} className="card" key={JSON.stringify(settings)}>
        <h2>What to send</h2>
        <label htmlFor="keyword">Keyword</label>
        <input id="keyword" name="keyword" defaultValue={settings.keyword} maxLength={50} placeholder="GUIDE" required />
        <label htmlFor="message">DM, with your link</label>
        <textarea id="message" name="message" rows={5} defaultValue={settings.message} required />
        <label className="check">
          <input type="checkbox" name="on" defaultChecked={settings.active_since !== null} />
          Send DMs for new comments
        </label>
        <Submit>Save</Submit>
      </form>

      <section className="card">
        <h2>Comments</h2>
        {comments.length === 0 ? (
          <p className="hint">Nothing yet. Turn the test on, then comment from your second account.</p>
        ) : (
          <ul>
            {comments.map((comment) => (
              <li key={comment.comment_id}>
                <strong className={`status ${comment.status}`}>{words[comment.status]}</strong>
                <span>{comment.username ? `@${comment.username}` : "Someone"}: {comment.comment_text}</span>
                <small>
                  {new Date(comment.received_at).toISOString().slice(0, 16).replace("T", " ")} UTC,{" "}
                  {comment.source === "webhook" ? "arrived by itself" : "found by checking"}
                  {comment.detail && `. ${comment.detail}`}
                </small>
              </li>
            ))}
          </ul>
        )}
        {comments.length > 0 && (
          <form action={clearResults}>
            <Submit quiet confirm="Delete all results? This cannot be undone.">Delete results</Submit>
          </form>
        )}
      </section>
    </>
  );
}
