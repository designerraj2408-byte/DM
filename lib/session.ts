import "server-only";
import { createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "./config";
import { safeEqual } from "./core";

const NAME = "dm_test_session";
const HOURS = 12;

// Changing either value logs everyone out.
const sign = (expires: string) =>
  createHmac("sha256", `${env("ADMIN_PASSWORD")}:${env("SUPABASE_SECRET_KEY")}`).update(expires).digest("hex");

export async function startSession() {
  const expires = String(Date.now() + HOURS * 3_600_000);
  (await cookies()).set(NAME, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: HOURS * 3600,
  });
}

export async function endSession() {
  (await cookies()).delete(NAME);
}

export async function requireSession() {
  const [expires = "", signature = ""] = ((await cookies()).get(NAME)?.value ?? "").split(".");
  const ok = env("ADMIN_PASSWORD") && Number(expires) > Date.now() && safeEqual(signature, sign(expires));
  if (!ok) redirect("/login");
}
