import type { ApplicationStatus } from "@prisma/client";

/**
 * Strict forward path (no skips):
 * Draft → Applied → Screening → Interviewing → Offer → Accepted | Rejected | Withdrawn
 *
 * Terminal states accept no further transitions.
 * Withdrawn / Rejected / Accepted are only reachable from Offer.
 */
export const APPLICATION_STATUSES = [
  "Draft",
  "Applied",
  "Screening",
  "Interviewing",
  "Offer",
  "Accepted",
  "Rejected",
  "Withdrawn",
] as const satisfies readonly ApplicationStatus[];

export const TERMINAL_STATUSES: readonly ApplicationStatus[] = [
  "Accepted",
  "Rejected",
  "Withdrawn",
];

const ALLOWED_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  Draft: ["Applied"],
  Applied: ["Screening"],
  Screening: ["Interviewing"],
  Interviewing: ["Offer"],
  Offer: ["Accepted", "Rejected", "Withdrawn"],
  Accepted: [],
  Rejected: [],
  Withdrawn: [],
};

export function isTerminalStatus(status: ApplicationStatus): boolean {
  return TERMINAL_STATUSES.includes(status);
}

export function getAllowedTransitions(
  from: ApplicationStatus,
): ApplicationStatus[] {
  return [...ALLOWED_TRANSITIONS[from]];
}

export function canTransition(
  from: ApplicationStatus,
  to: ApplicationStatus,
): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export type TransitionValidation =
  | { ok: true; appliedAt?: Date }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

/**
 * Server-side transition validation. Call from actions — do not rely on UI alone.
 */
export function validateStatusTransition(input: {
  from: ApplicationStatus;
  to: ApplicationStatus;
  appliedAtRaw?: string | null;
  existingAppliedAt?: Date | null;
}): TransitionValidation {
  const { from, to, appliedAtRaw, existingAppliedAt } = input;

  if (from === to) {
    return { ok: false, error: `Application is already ${from}.` };
  }

  if (isTerminalStatus(from)) {
    return {
      ok: false,
      error: `${from} is a terminal status. No further transitions are allowed.`,
    };
  }

  if (!canTransition(from, to)) {
    const allowed = getAllowedTransitions(from);
    const hint =
      allowed.length > 0
        ? ` Allowed next step(s): ${allowed.join(", ")}.`
        : "";
    return {
      ok: false,
      error: `Illegal transition: ${from} → ${to}.${hint}`,
    };
  }

  if (to === "Applied") {
    const raw = appliedAtRaw?.trim() || "";
    if (!raw && !existingAppliedAt) {
      return {
        ok: false,
        error: "Moving to Applied requires applied_at.",
        fieldErrors: {
          appliedAt: ["Enter the date this application was submitted."],
        },
      };
    }

    if (raw) {
      const appliedAt = parseAppliedAt(raw);
      if (!appliedAt) {
        return {
          ok: false,
          error: "applied_at must be a valid date.",
          fieldErrors: { appliedAt: ["Enter a valid date."] },
        };
      }
      return { ok: true, appliedAt };
    }

    return { ok: true, appliedAt: existingAppliedAt ?? undefined };
  }

  return { ok: true };
}

function parseAppliedAt(raw: string): Date | null {
  // Accept YYYY-MM-DD from <input type="date"> or full ISO.
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date;
}
