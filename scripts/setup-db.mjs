import { readFile } from "node:fs/promises";
import postgres from "postgres";

const url = process.env.POSTGRES_URL_NON_POOLING;
if (!url) throw new Error("POSTGRES_URL_NON_POOLING is missing from .env.local");

const sql = postgres(url, { max: 1, onnotice: () => {} });
try {
  await sql.unsafe(await readFile(new URL("../supabase/schema.sql", import.meta.url), "utf8"));
  console.log("Tables are ready.");
} finally {
  await sql.end();
}
