import { after } from "next/server";
import { env } from "@/lib/config";
import { commentsFromWebhook, isValidSignature, safeEqual } from "@/lib/core";
import { saveComments, sendQueued } from "@/lib/engine";

export const maxDuration = 300;

const log = (error: unknown) =>
  console.error("webhook:", error instanceof Error ? error.message : "unknown error");

/** Meta calls this once, when you save the callback address. */
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const expected = env("META_VERIFY_TOKEN");
  const ok =
    expected &&
    query.get("hub.mode") === "subscribe" &&
    safeEqual(query.get("hub.verify_token") ?? "", expected);
  return ok
    ? new Response(query.get("hub.challenge") ?? "", { headers: { "Content-Type": "text/plain" } })
    : new Response("Forbidden", { status: 403 });
}

/** Meta calls this for every new comment. */
export async function POST(request: Request) {
  const body = await request.text();
  if (!isValidSignature(body, request.headers.get("x-hub-signature-256"), env("META_APP_SECRET"))) {
    return new Response("Forbidden", { status: 403 });
  }
  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  try {
    await saveComments(commentsFromWebhook(payload), "webhook");
  } catch (error) {
    log(error);
    // Meta tries again later when it gets an error.
    return new Response("Try again", { status: 500 });
  }
  after(() => sendQueued().catch(log));
  return new Response("OK");
}
