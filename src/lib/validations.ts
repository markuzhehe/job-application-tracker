import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name is too long")
    .optional()
    .or(z.literal("")),
  email: z.string().trim().email("Enter a valid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const companySchema = z.object({
  name: z.string().trim().min(1, "Company name is required").max(200),
  website: z
    .string()
    .trim()
    .url("Enter a valid URL")
    .optional()
    .or(z.literal("")),
  notes: z.string().trim().max(5000).optional().or(z.literal("")),
});

export const contactSchema = z.object({
  companyId: z.string().min(1, "Company is required"),
  name: z.string().trim().min(1, "Contact name is required").max(200),
  email: z
    .string()
    .trim()
    .email("Enter a valid email")
    .optional()
    .or(z.literal("")),
  phone: z.string().trim().max(50).optional().or(z.literal("")),
  role: z.string().trim().max(200).optional().or(z.literal("")),
});

export const applicationSchema = z.object({
  companyId: z.string().min(1, "Company is required"),
  contactId: z.string().optional().or(z.literal("")),
  roleTitle: z.string().trim().min(1, "Role title is required").max(200),
  source: z.string().trim().max(200).optional().or(z.literal("")),
  notes: z.string().trim().max(5000).optional().or(z.literal("")),
});

export const applicationUpdateSchema = applicationSchema;

export const statusTransitionSchema = z.object({
  applicationId: z.string().min(1),
  toStatus: z.enum([
    "Draft",
    "Applied",
    "Screening",
    "Interviewing",
    "Offer",
    "Accepted",
    "Rejected",
    "Withdrawn",
  ]),
  // Absent date inputs arrive as null from FormData.get (Applied → Screening and later).
  appliedAt: z.string().nullish().or(z.literal("")),
});

export const interviewLogSchema = z.object({
  applicationId: z.string().min(1, "Application is required"),
  occurredAt: z.string().min(1, "Occurred at is required"),
  stage: z.string().trim().min(1, "Stage is required").max(200),
  outcome: z.string().trim().max(200).optional().or(z.literal("")),
  notes: z.string().trim().max(5000).optional().or(z.literal("")),
  /**
   * Optional status advance performed in the same transaction as the log insert.
   * Empty string means "do not change status".
   */
  advanceToStatus: z
    .enum([
      "",
      "Draft",
      "Applied",
      "Screening",
      "Interviewing",
      "Offer",
      "Accepted",
      "Rejected",
      "Withdrawn",
    ])
    .optional(),
});
