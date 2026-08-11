import { z } from "zod";

export const applicationSchema = z.object({
  hrEmail: z.string().trim().email("Enter a valid HR email"),
  companyName: z.string().trim().min(2, "Company name is required"),
  jobRole: z.string().trim().min(2, "Job role is required"),
  recruiterName: z.string().trim().optional(),
  jobUrl: z.string().trim().url("Enter a valid job URL").optional().or(z.literal("")),
  templateId: z.string().min(1, "Select a template"),
  resumeId: z.string().min(1, "Select a resume"),
  customSubject: z.string().trim().optional(),
  customBody: z.string().trim().optional()
});

export const historyQuerySchema = z.object({
  q: z.string().optional().default(""),
  page: z.coerce.number().int().positive().default(1),
  sort: z.enum(["company", "role", "email", "status", "sentAt"]).default("sentAt"),
  direction: z.enum(["asc", "desc"]).default("desc")
});

export type ApplicationInput = z.infer<typeof applicationSchema>;
