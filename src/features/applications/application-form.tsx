"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Edit3, Eye, Send, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { applicationSchema, type ApplicationInput } from "@/features/applications/applications.validation";
import { useToast } from "@/components/app/toast-provider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RoleNameInput } from "@/features/roles/role-name-input";
import { DEFAULT_ROLE_OPTIONS, getRoleOptions, getRoleTemplateName, normalizeRoleName } from "@/features/roles/role-options";

type Option = { id: string; name: string; isDefault?: boolean };
type SettingsDefaults = { defaultResumeId?: string | null; defaultTemplateId?: string | null } | null;

type Props = {
  resumes: Option[];
  templates: Option[];
  settings: SettingsDefaults;
};

type Preview = {
  subject: string;
  body: string;
  resumeName: string;
};

export function ApplicationForm({ resumes, templates, settings }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [preview, setPreview] = React.useState<Preview | null>(null);
  const [isPreviewing, setIsPreviewing] = React.useState(false);
  const [isSending, setIsSending] = React.useState(false);
  const [customizing, setCustomizing] = React.useState(false);

  const roleOptions = React.useMemo(() => getRoleOptions(resumes.map((resume) => resume.name)), [resumes]);
  const fallbackTemplate =
    templates.find((template) =>
      DEFAULT_ROLE_OPTIONS.some((role) => normalizeRoleName(role) === normalizeRoleName(template.name))
    )?.id ??
    settings?.defaultTemplateId ??
    templates[0]?.id ??
    "";

  const form = useForm<ApplicationInput>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      hrEmail: "",
      companyName: "Hiring Team",
      jobRole: "",
      recruiterName: "",
      jobUrl: "",
      templateId: "",
      resumeId: "",
      customSubject: "",
      customBody: ""
    }
  });

  const selectedRole = form.watch("jobRole");
  const selectedResume = resumes.find((resume) => resume.id === form.watch("resumeId"));

  React.useEffect(() => {
    if (!selectedRole.trim()) {
      form.setValue("resumeId", "", { shouldValidate: true });
      form.setValue("templateId", "", { shouldValidate: true });
      return;
    }

    const matchingResume = resumes.find((resume) => normalizeRoleName(resume.name) === normalizeRoleName(selectedRole));
    const matchingTemplate = templates.find(
      (template) => normalizeRoleName(template.name) === normalizeRoleName(getRoleTemplateName(selectedRole))
    );

    form.setValue("resumeId", matchingResume?.id ?? "", { shouldValidate: true });
    form.setValue("templateId", matchingTemplate?.id ?? fallbackTemplate, { shouldValidate: true });
  }, [fallbackTemplate, form, resumes, selectedRole, templates]);

  async function requestPreview(values: ApplicationInput) {
    setIsPreviewing(true);
    try {
      const response = await fetch("/api/applications/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.message || "Preview failed");
      setPreview(result.data);
    } catch (error) {
      toast({
        title: "Preview failed",
        description: error instanceof Error ? error.message : "Unable to render the email preview.",
        variant: "destructive"
      });
    } finally {
      setIsPreviewing(false);
    }
  }

  async function sendEmail(values = form.getValues()) {
    setIsSending(true);
    try {
      const response = await fetch("/api/applications/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.message || "Send failed");
      toast({ title: "Email sent", description: `Application sent to ${values.hrEmail}.` });
      // router.push("/history");
      // form.reset();
      form.reset({
        hrEmail: "",
        companyName: "Hiring Team",
        jobRole: "",
        recruiterName: "",
        jobUrl: "",
        templateId: "",
        resumeId: "",
        customSubject: "",
        customBody: "",
      });
      setCustomizing(false);
      router.refresh();
    } catch (error) {
      toast({
        title: "Email was not sent",
        description: error instanceof Error ? error.message : "Check SMTP credentials and try again.",
        variant: "destructive"
      });
    } finally {
      setIsSending(false);
    }
  }

  return (
    <>
      <form onSubmit={form.handleSubmit(requestPreview)} className="grid gap-5">
        <div className="grid gap-5 md:grid-cols-2">
          <FormField label="Role" error={form.formState.errors.jobRole?.message}>
            <RoleNameInput
              id="application-role-options"
              value={selectedRole}
              options={roleOptions}
              onChange={(value) => form.setValue("jobRole", value, { shouldDirty: true, shouldValidate: true })}
            />
          </FormField>
          <FormField label="HR Email" error={form.formState.errors.hrEmail?.message}>
            <Input type="email" placeholder="recruiter@company.com" {...form.register("hrEmail")} />
          </FormField>
        </div>
        <input type="hidden" {...form.register("companyName")} />
        <input type="hidden" {...form.register("recruiterName")} />
        <input type="hidden" {...form.register("jobUrl")} />
        <input type="hidden" {...form.register("templateId")} />
        <input type="hidden" {...form.register("resumeId")} />

        {selectedRole ? (
          <div className="rounded-md border bg-muted/40 p-3 text-sm text-muted-foreground">
            Matching resume:{" "}
            <span className="font-medium text-foreground">
              {selectedResume?.name ?? `Upload a resume named "${selectedRole}" first`}
            </span>
            {form.formState.errors.resumeId?.message ? (
              <p className="mt-1 text-destructive">{form.formState.errors.resumeId.message}</p>
            ) : null}
          </div>
        ) : null}

        <div className="rounded-md border bg-muted/30 p-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium">Email content</p>
              <p className="text-sm text-muted-foreground">
                {customizing ? "Empty custom fields will use the selected template defaults." : "Using the selected template defaults."}
              </p>
            </div>
            <Button type="button" variant="outline" onClick={() => setCustomizing((value) => !value)}>
              <Edit3 className="h-4 w-4" />
              {customizing ? "Use Defaults" : "Customize"}
            </Button>
          </div>
          {customizing ? (
            <div className="mt-4 grid gap-4">
              <FormField label="Custom Subject" error={form.formState.errors.customSubject?.message}>
                <Input placeholder="Leave empty to use template subject" {...form.register("customSubject")} />
              </FormField>
              <FormField label="Custom Mail Template" error={form.formState.errors.customBody?.message}>
                <Textarea rows={8} placeholder="Leave empty to use template body" {...form.register("customBody")} />
              </FormField>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={() => router.push("/")}>
            <X className="h-4 w-4" />
            Cancel
          </Button>
          <Button type="submit" disabled={isPreviewing || resumes.length === 0 || templates.length === 0}>
            <Eye className="h-4 w-4" />
            {isPreviewing ? "Rendering..." : "Preview"}
          </Button>
          <Button
            type="button"
            onClick={form.handleSubmit(sendEmail)}
            disabled={isSending || resumes.length === 0 || templates.length === 0}
          >
            <Send className="h-4 w-4" />
            {isSending ? "Sending..." : "Send Mail"}
          </Button>
        </div>
      </form>

      <Dialog open={Boolean(preview)} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Email Preview</DialogTitle>
            <DialogDescription>Review the final message before sending.</DialogDescription>
          </DialogHeader>
          {preview ? (
            <div className="space-y-4">
              <div className="rounded-md border p-3">
                <p className="text-xs font-medium uppercase text-muted-foreground">Subject</p>
                <p className="mt-1 font-medium">{preview.subject}</p>
              </div>
              <div className="rounded-md border p-3">
                <p className="text-xs font-medium uppercase text-muted-foreground">Email Body</p>
                <pre className="mt-2 whitespace-pre-wrap font-sans text-sm leading-6">{preview.body}</pre>
              </div>
              <div className="rounded-md border p-3 text-sm">
                Resume: <span className="font-medium">{preview.resumeName}</span>
              </div>
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" onClick={() => setPreview(null)}>
                  Back
                </Button>
                <Button type="button" onClick={() => sendEmail()} disabled={isSending}>
                  <Send className="h-4 w-4" />
                  {isSending ? "Sending..." : "Send Email"}
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
