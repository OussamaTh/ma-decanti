"use client";

import { useFormStatus } from "react-dom";

export default function SubmitButton({ children, pending: label = "Enregistrement…" }: { children: React.ReactNode; pending?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn btn-primary disabled:opacity-60">
      {pending ? label : children}
    </button>
  );
}
