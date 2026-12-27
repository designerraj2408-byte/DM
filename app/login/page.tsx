import { login } from "../actions";
import { Submit } from "../submit";

const problems: Record<string, string> = {
  setup: "Set ADMIN_PASSWORD in Vercel first. It needs at least 12 characters. Then deploy again.",
  database: "The database did not answer. Check the Supabase settings in Vercel.",
  wait: "Too many wrong tries. Wait 15 minutes.",
  wrong: "That password is not right.",
};

export default async function Login({ searchParams }: { searchParams: Promise<{ problem?: string }> }) {
  const problem = problems[(await searchParams).problem ?? ""];
  return (
    <form action={login} className="card narrow">
      <h1>Comment to DM test</h1>
      {problem && <p className="note bad" role="alert">{problem}</p>}
      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" autoComplete="current-password" required />
      <Submit>Log in</Submit>
    </form>
  );
}
