"use client";

import { useActionState } from "react";
import type { AuthActionState } from "@/app/actions/auth";

type AuthFormProps = {
  action: (
    prev: AuthActionState,
    formData: FormData,
  ) => Promise<AuthActionState>;
  submitLabel: string;
  showName?: boolean;
};

const initialState: AuthActionState = {};

export function AuthForm({
  action,
  submitLabel,
  showName = false,
}: AuthFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="stack-form">
      {showName ? (
        <label className="field">
          <span>Name</span>
          <input name="name" type="text" autoComplete="name" />
          {state.fieldErrors?.name ? (
            <em className="field-error">{state.fieldErrors.name[0]}</em>
          ) : null}
        </label>
      ) : null}

      <label className="field">
        <span>Email</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
        />
        {state.fieldErrors?.email ? (
          <em className="field-error">{state.fieldErrors.email[0]}</em>
        ) : null}
      </label>

      <label className="field">
        <span>Password</span>
        <input
          name="password"
          type="password"
          autoComplete={showName ? "new-password" : "current-password"}
          required
          minLength={8}
        />
        {state.fieldErrors?.password ? (
          <em className="field-error">{state.fieldErrors.password[0]}</em>
        ) : null}
      </label>

      {state.error ? <p className="form-error">{state.error}</p> : null}

      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? "Working…" : submitLabel}
      </button>
    </form>
  );
}
