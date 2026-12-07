"use client";

import { useActionState } from "react";
import { FormSubmit } from "@/components/form-submit";

type ActionState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

type CreateFormProps = {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  submitLabel: string;
  children: React.ReactNode;
};

const initialState: ActionState = {};

export function CreateForm({
  action,
  submitLabel,
  children,
}: CreateFormProps) {
  const [state, formAction] = useActionState(action, initialState);

  return (
    <form action={formAction} className="stack-form">
      {children}
      {state.error ? <p className="form-error">{state.error}</p> : null}
      {state.fieldErrors
        ? Object.entries(state.fieldErrors).map(([field, messages]) => (
            <p key={field} className="field-error">
              {field}: {messages[0]}
            </p>
          ))
        : null}
      <FormSubmit label={submitLabel} />
    </form>
  );
}
