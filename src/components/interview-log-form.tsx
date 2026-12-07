"use client";

import { useActionState } from "react";
import type { ApplicationStatus } from "@prisma/client";
import { createInterviewLogAction } from "@/app/actions/interviews";
import type { FormActionState } from "@/lib/action-state";
import { getAllowedTransitions } from "@/lib/status-workflow";
import { FormSubmit } from "@/components/form-submit";

const initialState: FormActionState = {};

type InterviewLogFormProps = {
  applicationId: string;
  currentStatus: ApplicationStatus;
};

function defaultDateTimeLocal(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}

export function InterviewLogForm({
  applicationId,
  currentStatus,
}: InterviewLogFormProps) {
  const [state, formAction] = useActionState(
    createInterviewLogAction,
    initialState,
  );
  const allowed = getAllowedTransitions(currentStatus);

  return (
    <div className="panel">
      <h2 className="section-title">Log interview</h2>
      <p className="muted" style={{ marginTop: 0 }}>
        Saves the interview log and optionally advances status in one database
        transaction (application row locked with FOR UPDATE).
      </p>

      <form action={formAction} className="stack-form">
        <input type="hidden" name="applicationId" value={applicationId} />

        <label className="field">
          <span>Occurred at</span>
          <input
            type="datetime-local"
            name="occurredAt"
            required
            defaultValue={defaultDateTimeLocal()}
          />
          {state.fieldErrors?.occurredAt ? (
            <em className="field-error">{state.fieldErrors.occurredAt[0]}</em>
          ) : null}
        </label>

        <label className="field">
          <span>Stage</span>
          <input
            name="stage"
            required
            maxLength={200}
            placeholder="Phone screen, technical, onsite…"
            list="interview-stages"
          />
          <datalist id="interview-stages">
            <option value="Phone screen" />
            <option value="Recruiter screen" />
            <option value="Technical" />
            <option value="Hiring manager" />
            <option value="Onsite" />
            <option value="Final" />
          </datalist>
          {state.fieldErrors?.stage ? (
            <em className="field-error">{state.fieldErrors.stage[0]}</em>
          ) : null}
        </label>

        <label className="field">
          <span>Outcome</span>
          <input
            name="outcome"
            maxLength={200}
            placeholder="Passed, waiting, rejected…"
          />
        </label>

        <label className="field">
          <span>Notes</span>
          <textarea name="notes" maxLength={5000} />
        </label>

        <label className="field">
          <span>Also advance status (optional)</span>
          <select name="advanceToStatus" defaultValue="">
            <option value="">Keep current ({currentStatus})</option>
            {allowed.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>

        {state.error ? <p className="form-error">{state.error}</p> : null}
        <FormSubmit label="Save interview log" />
      </form>
    </div>
  );
}
