"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { applicationSchema } from "@/lib/validations";

export type FormActionState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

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

  let contactId: string | null = null;
  if (parsed.data.contactId) {
    const contact = await prisma.contact.findFirst({
      where: {
        id: parsed.data.contactId,
        userId,
        companyId: company.id,
      },
      select: { id: true },
    });
    if (!contact) {
      return { error: "Contact not found for that company." };
    }
    contactId = contact.id;
  }

  try {
    await prisma.application.create({
      data: {
        userId,
        companyId: company.id,
        contactId,
        roleTitle: parsed.data.roleTitle,
        status: "Draft",
        source: parsed.data.source || null,
        notes: parsed.data.notes || null,
      },
    });
  } catch {
    return {
      error:
        "Could not create application. You may already track this company + role.",
    };
  }

  revalidatePath("/applications");
  revalidatePath("/dashboard");
  redirect("/applications");
}
