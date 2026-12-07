"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ApplicationStatus, Prisma } from "@prisma/client";
import type { FormActionState } from "@/lib/action-state";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { interviewLogSchema } from "@/lib/validations";
import { validateStatusTransition } from "@/lib/status-workflow";

export type { FormActionState };

type LockedApplicationRow = {
  id: string;
  status: ApplicationStatus;
  applied_at: Date | null;
  user_id: string;
};

function parseOccurredAt(raw: string): Date | null {
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date;
}

/**
 * Create an interview log and optionally advance application status
 * in one interactive transaction.
 *
 * Concurrency: locks the owned applications row with `SELECT … FOR UPDATE`
 * via a Prisma tagged-template `$queryRaw` (parameterized — not string-concat SQL).
 */
export async function createInterviewLogAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const userId = await requireUserId();
  const parsed = interviewLogSchema.safeParse({
    applicationId: formData.get("applicationId"),
    occurredAt: formData.get("occurredAt"),
    stage: formData.get("stage"),
    outcome: formData.get("outcome"),
    notes: formData.get("notes"),
    advanceToStatus: formData.get("advanceToStatus") ?? "",
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const occurredAt = parseOccurredAt(parsed.data.occurredAt);
  if (!occurredAt) {
    return {
      error: "Occurred at must be a valid date/time.",
      fieldErrors: { occurredAt: ["Enter a valid date and time."] },
    };
  }

  const advanceTo =
    parsed.data.advanceToStatus && parsed.data.advanceToStatus.length > 0
      ? (parsed.data.advanceToStatus as ApplicationStatus)
      : null;

  try {
    await prisma.$transaction(async (tx) => {
      const locked = await lockOwnedApplication(
        tx,
        parsed.data.applicationId,
        userId,
      );
      if (!locked) {
        throw new InterviewActionError("Application not found.");
      }

      let nextStatus: ApplicationStatus | undefined;
      let appliedAt: Date | undefined;

      if (advanceTo) {
        const validation = validateStatusTransition({
          from: locked.status,
          to: advanceTo,
          existingAppliedAt: locked.applied_at,
        });
        if (!validation.ok) {
          throw new InterviewActionError(validation.error, validation.fieldErrors);
        }
        nextStatus = advanceTo;
        appliedAt = validation.appliedAt;
      }

      await tx.interviewLog.create({
        data: {
          userId,
          applicationId: locked.id,
          occurredAt,
          stage: parsed.data.stage,
          outcome: parsed.data.outcome || null,
          notes: parsed.data.notes || null,
        },
      });

      // Touch the locked application row (status and/or updatedAt) in the same txn.
      await tx.application.update({
        where: { id: locked.id },
        data: {
          status: nextStatus ?? locked.status,
          ...(appliedAt ? { appliedAt } : {}),
        },
      });
    });
  } catch (error) {
    if (error instanceof InterviewActionError) {
      return { error: error.message, fieldErrors: error.fieldErrors };
    }
    throw error;
  }

  revalidatePath("/dashboard");
  revalidatePath("/applications");
  revalidatePath(`/applications/${parsed.data.applicationId}`);
  redirect(`/applications/${parsed.data.applicationId}`);
}

async function lockOwnedApplication(
  tx: Prisma.TransactionClient,
  applicationId: string,
  userId: string,
): Promise<LockedApplicationRow | null> {
  // Parameterized tagged template — values are bound, never concatenated.
  const rows = await tx.$queryRaw<LockedApplicationRow[]>`
    SELECT id, status, applied_at, user_id
    FROM applications
    WHERE id = ${applicationId}
      AND user_id = ${userId}
    FOR UPDATE
  `;
  return rows[0] ?? null;
}

class InterviewActionError extends Error {
  fieldErrors?: Record<string, string[]>;

  constructor(message: string, fieldErrors?: Record<string, string[]>) {
    super(message);
    this.name = "InterviewActionError";
    this.fieldErrors = fieldErrors;
  }
}
