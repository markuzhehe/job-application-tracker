"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormActionState } from "@/lib/action-state";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { contactSchema } from "@/lib/validations";

export type { FormActionState };

function revalidateContactPaths(id?: string) {
  revalidatePath("/contacts");
  revalidatePath("/dashboard");
  revalidatePath("/applications");
  if (id) {
    revalidatePath(`/contacts/${id}`);
    revalidatePath(`/contacts/${id}/edit`);
  }
}

export async function createContactAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const userId = await requireUserId();
  const parsed = contactSchema.safeParse({
    companyId: formData.get("companyId"),
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    role: formData.get("role"),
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

  const created = await prisma.contact.create({
    data: {
      userId,
      companyId: company.id,
      name: parsed.data.name,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      role: parsed.data.role || null,
    },
    select: { id: true },
  });

  revalidateContactPaths(created.id);
  redirect(`/contacts/${created.id}`);
}

export async function updateContactAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");
  if (!id) {
    return { error: "Contact id is required." };
  }

  const existing = await prisma.contact.findFirst({
    where: { id, userId },
    select: { id: true },
  });
  if (!existing) {
    return { error: "Contact not found." };
  }

  const parsed = contactSchema.safeParse({
    companyId: formData.get("companyId"),
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    role: formData.get("role"),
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

  await prisma.contact.update({
    where: { id: existing.id },
    data: {
      companyId: company.id,
      name: parsed.data.name,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      role: parsed.data.role || null,
    },
  });

  revalidateContactPaths(existing.id);
  redirect(`/contacts/${existing.id}`);
}

export async function deleteContactAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");
  if (!id) {
    return { error: "Contact id is required." };
  }

  const existing = await prisma.contact.findFirst({
    where: { id, userId },
    select: { id: true },
  });
  if (!existing) {
    return { error: "Contact not found." };
  }

  // Applications.contactId is ON DELETE SET NULL — safe to delete.
  await prisma.contact.delete({ where: { id: existing.id } });
  revalidateContactPaths();
  redirect("/contacts");
}
