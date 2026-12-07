"use client";

import { useActionState } from "react";
import type { FormActionState } from "@/lib/action-state";
import { FormSubmit } from "@/components/form-submit";

const initialState: FormActionState = {};

type ConfirmDeleteFormProps = {
  id: string;
  action: (
    prev: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
  label?: string;
  warning?: string;
};

export function ConfirmDeleteForm({
  id,
  action,
  label = "Delete",
  warning = "This cannot be undone.",
}: ConfirmDeleteFormProps) {
  const [state, formAction] = useActionState(action, initialState);

  return (
    <form action={formAction} className="stack-form danger-zone">
      <input type="hidden" name="id" value={id} />
      <p className="muted" style={{ margin: 0 }}>
        {warning}
      </p>
      {state.error ? <p className="form-error">{state.error}</p> : null}
      <FormSubmit label={label} variant="danger" />
    </form>
  );
}
