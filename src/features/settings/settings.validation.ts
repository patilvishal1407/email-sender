import { z } from "zod";

export const settingsSchema = z.object({
  senderName: z.string().trim().min(2, "Name is required"),
  senderEmail: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  smtpHost: z.string().trim().optional(),
  smtpPort: z.coerce.number().int().positive("SMTP port is required").optional().nullable(),
  smtpUser: z.string().trim().optional(),
  smtpPassword: z.string().optional(),
  phone: z.string().trim().optional(),
  linkedin: z.string().trim().url("Enter a valid LinkedIn URL").optional().or(z.literal("")),
  github: z.string().trim().url("Enter a valid GitHub URL").optional().or(z.literal("")),
  portfolio: z.string().trim().url("Enter a valid portfolio URL").optional().or(z.literal("")),
  signature: z.string().trim().min(2, "Signature is required"),
  defaultResumeId: z.string().optional().nullable(),
  defaultTemplateId: z.string().optional().nullable()
});

export type SettingsInput = z.infer<typeof settingsSchema>;
export type SettingsFormInput = z.input<typeof settingsSchema>;
