"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="card narrow">
      <h1>Something went wrong</h1>
      <p>The database may be asleep or its settings may be wrong. Check Supabase, then try again.</p>
      <button type="button" onClick={reset}>Try again</button>
    </div>
  );
}
