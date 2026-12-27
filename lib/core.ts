import { createHmac, timingSafeEqual } from "node:crypto";

export const MAX_MESSAGE_BYTES = 1000;

export type IncomingComment = {
  id: string;
  text: string;
  username: string | null;
  fromId: string | null;
};

export function safeEqual(a: string, b: string): boolean {
  // Hash first so different lengths can be compared in constant time.
  const hash = (v: string) => createHmac("sha256", "compare").update(v).digest();
  return timingSafeEqual(hash(a), hash(b));
}

export function isValidSignature(body: string, header: string | null, appSecret: string): boolean {
  if (!header || !appSecret) return false;
  const expected = "sha256=" + createHmac("sha256", appSecret).update(body, "utf8").digest("hex");
  return safeEqual(header, expected);
}

/** Whole-word match in any language, ignoring upper and lower case. */
export function matchesKeyword(text: string, keyword: string): boolean {
  const wanted = keyword.normalize("NFKC").trim();
  if (!wanted) return false;
  const escaped = wanted.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const letter = "[\\p{L}\\p{N}\\p{M}_]";
  return new RegExp(`(?<!${letter})${escaped}(?!${letter})`, "iu").test(text.normalize("NFKC"));
}

export function byteLength(text: string): number {
  return Buffer.byteLength(text, "utf8");
}

const record = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" ? (v as Record<string, unknown>) : {};
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown): string | null => (typeof v === "string" && v ? v : null);

/** Reads one comment as Meta writes it, in notifications and in comment lists. */
export function parseComment(raw: unknown): IncomingComment | null {
  const value = record(raw);
  const id = str(value.id);
  if (!id) return null;
  const from = record(value.from);
  return {
    id,
    text: str(value.text) ?? "",
    username: str(from.username) ?? str(value.username),
    fromId: str(from.id),
  };
}

export function commentsFromWebhook(payload: unknown): IncomingComment[] {
  const root = record(payload);
  if (root.object !== "instagram") return [];
  return list(root.entry)
    .flatMap((entry) => list(record(entry).changes))
    .filter((change) => record(change).field === "comments")
    .map((change) => parseComment(record(change).value))
    .filter((comment) => comment !== null);
}
