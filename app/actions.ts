"use server";
import { redirect } from "next/navigation";
import { env } from "@/lib/config";
import { byteLength, MAX_MESSAGE_BYTES, safeEqual } from "@/lib/core";
import { db, getSettings, must } from "@/lib/db";
import { checkForComments } from "@/lib/engine";
import { getAccount, subscribeToComments } from "@/lib/meta";
import { endSession, requireSession, startSession } from "@/lib/session";

const reason = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong.");

function show(message: string, ok = true): never {
  redirect(`/?${new URLSearchParams({ [ok ? "ok" : "problem"]: message.slice(0, 300) })}`);
}

export async function login(form: FormData) {
  const expected = env("ADMIN_PASSWORD");
  if (expected.length < 12) redirect("/login?problem=setup");

  const since = new Date(Date.now() - 15 * 60_000).toISOString();
  const { count, error } = await db()
    .from("dm_test_login_failures")
    .select("id", { count: "exact", head: true })
    .gte("failed_at", since);
  if (error) redirect("/login?problem=database");
  if ((count ?? 0) >= 10) redirect("/login?problem=wait");

  if (!safeEqual(String(form.get("password") ?? ""), expected)) {
    must(await db().from("dm_test_login_failures").insert({}));
    redirect("/login?problem=wrong");
  }
  await startSession();
  redirect("/");
}

export async function logout() {
  await endSession();
  redirect("/login");
}

export async function saveSettings(form: FormData) {
  await requireSession();
  const keyword = String(form.get("keyword") ?? "").trim();
  const message = String(form.get("message") ?? "").replaceAll("\r\n", "\n").trim();
  const on = form.get("on") === "on";
  if (!keyword || keyword.length > 50) show("Write a keyword of up to 50 letters.", false);
  if (!message) show("Write the DM.", false);
  const bytes = byteLength(message);
  if (bytes > MAX_MESSAGE_BYTES) {
    show(`The DM is too long: ${bytes} of ${MAX_MESSAGE_BYTES} bytes. Emoji and some languages use more.`, false);
  }

  let problem = "";
  try {
    const before = await getSettings();
    // Keep the first "on" moment, so older comments never get a surprise DM.
    const active_since = on ? (before.active_since ?? new Date().toISOString()) : null;
    must(await db().from("dm_test_settings").update({ keyword, message, active_since }).eq("id", 1));
  } catch (error) {
    problem = reason(error);
  }
  if (problem) show(problem, false);
  show(on ? "Saved. The test is on for new comments." : "Saved. The test is off.");
}

export async function subscribe() {
  await requireSession();
  let problem = "";
  try {
    await subscribeToComments((await getAccount()).id);
  } catch (error) {
    problem = reason(error);
  }
  if (problem) show(problem, false);
  show("Meta accepted. New comments should now arrive by themselves.");
}

export async function checkNow() {
  await requireSession();
  let problem = "";
  let found = 0;
  try {
    found = await checkForComments();
  } catch (error) {
    problem = reason(error);
  }
  if (problem) show(problem, false);
  show(`Checked. Comments found since the test was turned on: ${found}.`);
}

export async function clearResults() {
  await requireSession();
  let problem = "";
  try {
    // Turning off first stops cleared comments from being found and answered again.
    must(await db().from("dm_test_settings").update({ active_since: null }).eq("id", 1));
    must(await db().from("dm_test_comments").delete().neq("comment_id", ""));
  } catch (error) {
    problem = reason(error);
  }
  if (problem) show(problem, false);
  show("Results deleted, and the test is off.");
}
