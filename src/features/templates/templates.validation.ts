import { z } from "zod";

export const templateSchema = z.object({
  name: z.string().trim().min(2, "Template name is required"),
  subject: z.string().trim().min(3, "Subject is required"),
  body: z.string().trim().min(20, "Body should be at least 20 characters")
});

export type TemplateInput = z.infer<typeof templateSchema>;
