"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ApplicationStatus } from "@prisma/client";
import type { FormActionState } from "@/lib/action-state";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import {
  applicationSchema,
  applicationUpdateSchema,
  statusTransitionSchema,
} from "@/lib/validations";
import { validateStatusTransition } from "@/lib/status-workflow";

export type { FormActionState };

async function resolveOwnedContact(
  userId: string,
  companyId: string,
  contactIdRaw: string | undefined,
): Promise<{ contactId: string | null; error?: string }> {
  if (!contactIdRaw) {
    return { contactId: null };
  }
  const contact = await prisma.contact.findFirst({
    where: { id: contactIdRaw, userId, companyId },
    select: { id: true },
  });
  if (!contact) {
    return { contactId: null, error: "Contact not found for that company." };
  }
  return { contactId: contact.id };
}

function revalidateApplicationPaths(id?: string) {
  revalidatePath("/applications");
  revalidatePath("/dashboard");
  if (id) {
    revalidatePath(`/applications/${id}`);
    revalidatePath(`/applications/${id}/edit`);
  }
}

export async function createApplicationAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const userId = await requireUserId();
  const parsed = applicationSchema.safeParse({
    companyId: formData.get("companyId"),
    contactId: formData.get("contactId"),
    roleTitle: formData.get("roleTitle"),
    source: formData.get("source"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const company = await prisma.company.findFirst({
    where: { id: parsed.data.companyId, userId },
    select: { id: true },
  });
  if (!company) {
    return { error: "Company not found." };
  }

  const contactResult = await resolveOwnedContact(
    userId,
    company.id,
    parsed.data.contactId || undefined,
  );
  if (contactResult.error) {
    return { error: contactResult.error };
  }

  let createdId: string;
  try {
    const created = await prisma.application.create({
      data: {
        userId,
        companyId: company.id,
        contactId: contactResult.contactId,
        roleTitle: parsed.data.roleTitle,
        status: "Draft",
        source: parsed.data.source || null,
        notes: parsed.data.notes || null,
      },
      select: { id: true },
    });
    createdId = created.id;
  } catch {
    return {
      error:
        "Could not create application. You may already track this company + role.",
    };
  }

  revalidateApplicationPaths(createdId);
  redirect(`/applications/${createdId}`);
}

export async function updateApplicationAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");
  if (!id) {
    return { error: "Application id is required." };
  }

  const existing = await prisma.application.findFirst({
    where: { id, userId },
  });
  if (!existing) {
    return { error: "Application not found." };
  }

  const parsed = applicationUpdateSchema.safeParse({
    companyId: formData.get("companyId"),
    contactId: formData.get("contactId"),
    roleTitle: formData.get("roleTitle"),
    source: formData.get("source"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const company = await prisma.company.findFirst({
    where: { id: parsed.data.companyId, userId },
    select: { id: true },
  });
  if (!company) {
    return { error: "Company not found." };
  }

  const contactResult = await resolveOwnedContact(
    userId,
    company.id,
    parsed.data.contactId || undefined,
  );
  if (contactResult.error) {
    return { error: contactResult.error };
  }

  try {
    await prisma.application.update({
      where: { id: existing.id },
      data: {
        companyId: company.id,
        contactId: contactResult.contactId,
        roleTitle: parsed.data.roleTitle,
        source: parsed.data.source || null,
        notes: parsed.data.notes || null,
      },
    });
  } catch {
    return {
      error:
        "Could not update application. Check for a duplicate company + role.",
    };
  }

  revalidateApplicationPaths(existing.id);
  redirect(`/applications/${existing.id}`);
}

export async function transitionApplicationStatusAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const userId = await requireUserId();
  const parsed = statusTransitionSchema.safeParse({
    applicationId: formData.get("applicationId"),
    toStatus: formData.get("toStatus"),
    appliedAt: formData.get("appliedAt"),
  });

  if (!parsed.success) {
    return {
      error: "Invalid status transition request.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const application = await prisma.application.findFirst({
    where: { id: parsed.data.applicationId, userId },
  });
  if (!application) {
    return { error: "Application not found." };
  }

  const toStatus = parsed.data.toStatus as ApplicationStatus;
  const validation = validateStatusTransition({
    from: application.status,
    to: toStatus,
    appliedAtRaw: parsed.data.appliedAt,
    existingAppliedAt: application.appliedAt,
  });

  if (!validation.ok) {
    return {
      error: validation.error,
      fieldErrors: validation.fieldErrors,
    };
  }

  await prisma.application.update({
    where: { id: application.id },
    data: {
      status: toStatus,
      ...(validation.appliedAt ? { appliedAt: validation.appliedAt } : {}),
    },
  });

  revalidateApplicationPaths(application.id);
  return {
    success: `Status updated: ${application.status} → ${toStatus}.`,
  };
}

export async function deleteApplicationAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");
  if (!id) {
    return { error: "Application id is required." };
  }

  const existing = await prisma.application.findFirst({
    where: { id, userId },
    select: { id: true },
  });
  if (!existing) {
    return { error: "Application not found." };
  }

  await prisma.application.delete({ where: { id: existing.id } });
  revalidateApplicationPaths();
  redirect("/applications");
}
