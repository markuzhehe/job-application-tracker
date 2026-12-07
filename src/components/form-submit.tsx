"use client";

import { useFormStatus } from "react-dom";

export function FormSubmit({
  label,
  variant = "primary",
}: {
  label: string;
  variant?: "primary" | "danger";
}) {
  const { pending } = useFormStatus();
  const className =
    variant === "danger" ? "btn btn-danger" : "btn btn-primary";
  return (
    <button type="submit" className={className} disabled={pending}>
      {pending ? "Working…" : label}
    </button>
  );
}
