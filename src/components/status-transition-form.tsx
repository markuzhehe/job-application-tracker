"use client";

import { useActionState, useMemo } from "react";
import type { ApplicationStatus } from "@prisma/client";
import {
  transitionApplicationStatusAction,
} from "@/app/actions/applications";
import type { FormActionState } from "@/lib/action-state";
import { getAllowedTransitions } from "@/lib/status-workflow";
import { FormSubmit } from "@/components/form-submit";

const initialState: FormActionState = {};

type StatusTransitionFormProps = {
  applicationId: string;
  currentStatus: ApplicationStatus;
  appliedAt: Date | string | null;
};

function toDateInputValue(value: Date | string | null): string {
  if (!value) {
    return new Date().toISOString().slice(0, 10);
  }
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  return date.toISOString().slice(0, 10);
}

export function StatusTransitionForm({
  applicationId,
  currentStatus,
  appliedAt,
}: StatusTransitionFormProps) {
  const [state, formAction] = useActionState(
    transitionApplicationStatusAction,
    initialState,
  );

  const allowed = useMemo(
    () => getAllowedTransitions(currentStatus),
    [currentStatus],
  );

  if (allowed.length === 0) {
    return (
      <div className="panel">
        <h2 className="section-title">Status</h2>
        <p className="empty">
          <span className="badge">{currentStatus}</span> is terminal — no further
          transitions are allowed.
        </p>
      </div>
    );
  }

  const needsAppliedAt = allowed.includes("Applied");

  return (
    <div className="panel">
      <h2 className="section-title">Change status</h2>
      <p className="muted" style={{ marginTop: 0 }}>
        Current: <span className="badge">{currentStatus}</span>
      </p>
      <p className="muted">
        Only the next legal step(s) are shown. Illegal jumps are rejected on the
        server even if forced.
      </p>

      <form action={formAction} className="stack-form">
        <input type="hidden" name="applicationId" value={applicationId} />

        <fieldset className="status-options">
          <legend>Move to</legend>
          {allowed.map((status) => (
            <label key={status} className="status-option">
              <input
                type="radio"
                name="toStatus"
                value={status}
                required
                defaultChecked={allowed.length === 1}
              />
              <span>{status}</span>
            </label>
          ))}
        </fieldset>

        {needsAppliedAt ? (
          <label className="field">
            <span>Applied at</span>
            <input
              type="date"
              name="appliedAt"
              required
              defaultValue={toDateInputValue(appliedAt)}
            />
            {state.fieldErrors?.appliedAt ? (
              <em className="field-error">{state.fieldErrors.appliedAt[0]}</em>
            ) : null}
          </label>
        ) : null}

        {state.error ? <p className="form-error">{state.error}</p> : null}
        {state.success ? <p className="form-success">{state.success}</p> : null}

        <FormSubmit label="Update status" />
      </form>
    </div>
  );
}
