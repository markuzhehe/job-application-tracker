"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { contactSchema } from "@/lib/validations";

export type FormActionState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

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

  await prisma.contact.create({
    data: {
      userId,
      companyId: company.id,
      name: parsed.data.name,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      role: parsed.data.role || null,
    },
  });

  revalidatePath("/contacts");
  redirect("/contacts");
}
