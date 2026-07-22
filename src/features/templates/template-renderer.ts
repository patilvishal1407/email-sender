import type { Settings } from "@prisma/client";
import type { ApplicationInput } from "@/features/applications/applications.validation";
import { getOpportunityRole } from "@/features/roles/role-options";

type RenderContext = Pick<ApplicationInput, "companyName" | "jobRole" | "recruiterName"> & {
  settings: Settings | null;
};

const emptyToFallback = (value: string | null | undefined, fallback = "") => value?.trim() || fallback;

export function renderTemplate(text: string, context: RenderContext) {
  const settings = context.settings;
  const senderName = emptyToFallback(settings?.senderName);
  const signature = emptyToFallback(settings?.signature)
    .replaceAll("{{senderName}}", senderName)
    .replaceAll("{{phone}}", emptyToFallback(settings?.phone))
    .replaceAll("{{senderEmail}}", emptyToFallback(settings?.senderEmail))
    .replaceAll("{{linkedin}}", emptyToFallback(settings?.linkedin))
    .replaceAll("{{github}}", emptyToFallback(settings?.github))
    .replaceAll("{{portfolio}}", emptyToFallback(settings?.portfolio))
    .split("\n")
    .filter((line) => line.trim() !== "")
    .join("\n");

  const replacements: Record<string, string> = {
    company: context.companyName,
    role: context.jobRole,
    opportunityRole: getOpportunityRole(context.jobRole),
    name: emptyToFallback(context.recruiterName, "Hiring Team"),
    phone: emptyToFallback(settings?.phone),
    senderEmail: emptyToFallback(settings?.senderEmail),
    linkedin: emptyToFallback(settings?.linkedin),
    github: emptyToFallback(settings?.github),
    portfolio: emptyToFallback(settings?.portfolio),
    signature,
    senderName
  };

  return Object.entries(replacements).reduce(
    (result, [key, value]) => result.replaceAll(`{{${key}}}`, value),
    text
  );
}
