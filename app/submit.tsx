"use client";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

export function Submit({ children, quiet, confirm }: { children: ReactNode; quiet?: boolean; confirm?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={quiet ? "quiet" : undefined}
      disabled={pending}
      onClick={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault();
      }}
    >
      {pending ? "Please wait…" : children}
    </button>
  );
}
