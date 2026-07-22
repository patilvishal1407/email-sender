import { z } from "zod";

export const resumeRenameSchema = z.object({
  name: z.string().trim().min(2, "Resume name is required")
});

export const resumeDefaultSchema = z.object({
  isDefault: z.boolean()
});
