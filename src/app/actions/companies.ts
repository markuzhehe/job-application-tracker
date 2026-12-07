"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { companySchema } from "@/lib/validations";

export type FormActionState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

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

  try {
    await prisma.company.create({
      data: {
        userId,
        name: parsed.data.name,
        website: parsed.data.website || null,
        notes: parsed.data.notes || null,
      },
    });
  } catch {
    return {
      error:
        "Could not create company. You may already have one with that name.",
    };
  }

  revalidatePath("/companies");
  redirect("/companies");
}
