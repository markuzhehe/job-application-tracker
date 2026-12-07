"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormActionState } from "@/lib/action-state";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { companySchema } from "@/lib/validations";

export type { FormActionState };

function revalidateCompanyPaths(id?: string) {
  revalidatePath("/companies");
  revalidatePath("/dashboard");
  revalidatePath("/applications");
  revalidatePath("/contacts");
  if (id) {
    revalidatePath(`/companies/${id}`);
    revalidatePath(`/companies/${id}/edit`);
  }
}

export async function createCompanyAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const userId = await requireUserId();
  const parsed = companySchema.safeParse({
    name: formData.get("name"),
    website: formData.get("website"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  let createdId: string;
  try {
    const created = await prisma.company.create({
      data: {
        userId,
        name: parsed.data.name,
        website: parsed.data.website || null,
        notes: parsed.data.notes || null,
      },
      select: { id: true },
    });
    createdId = created.id;
  } catch {
    return {
      error:
        "Could not create company. You may already have one with that name.",
    };
  }

  revalidateCompanyPaths(createdId);
  redirect(`/companies/${createdId}`);
}

export async function updateCompanyAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");
  if (!id) {
    return { error: "Company id is required." };
  }

  const existing = await prisma.company.findFirst({
    where: { id, userId },
    select: { id: true },
  });
  if (!existing) {
    return { error: "Company not found." };
  }

  const parsed = companySchema.safeParse({
    name: formData.get("name"),
    website: formData.get("website"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await prisma.company.update({
      where: { id: existing.id },
      data: {
        name: parsed.data.name,
        website: parsed.data.website || null,
        notes: parsed.data.notes || null,
      },
    });
  } catch {
    return {
      error:
        "Could not update company. You may already have one with that name.",
    };
  }

  revalidateCompanyPaths(existing.id);
  redirect(`/companies/${existing.id}`);
}

export async function deleteCompanyAction(
  _prev: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");
  if (!id) {
    return { error: "Company id is required." };
  }

  const existing = await prisma.company.findFirst({
    where: { id, userId },
    select: { id: true, _count: { select: { applications: true } } },
  });
  if (!existing) {
    return { error: "Company not found." };
  }

  if (existing._count.applications > 0) {
    return {
      error:
        "Cannot delete a company that still has applications. Delete or reassign those applications first.",
    };
  }

  await prisma.company.delete({ where: { id: existing.id } });
  revalidateCompanyPaths();
  redirect("/companies");
}
