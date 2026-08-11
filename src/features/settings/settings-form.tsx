"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileSignature, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { settingsSchema, type SettingsFormInput, type SettingsInput } from "@/features/settings/settings.validation";
import { DEFAULT_SIGNATURE } from "@/features/settings/default-signature";
import { useToast } from "@/components/app/toast-provider";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type Option = { id: string; name: string };
type SettingsValue = {
  senderName?: string | null;
  senderEmail?: string | null;
  smtpHost?: string | null;
  smtpPort?: number | null;
  smtpUser?: string | null;
  smtpPassword?: string | null;
  phone?: string | null;
  linkedin?: string | null;
  github?: string | null;
  portfolio?: string | null;
  signature?: string | null;
  defaultResumeId?: string | null;
  defaultTemplateId?: string | null;
};

export function SettingsForm({
  settings,
  resumes,
  templates
}: {
  settings: SettingsValue | null;
  resumes: Option[];
  templates: Option[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const form = useForm<SettingsFormInput, unknown, SettingsInput>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      senderName: settings?.senderName ?? "",
      senderEmail: settings?.senderEmail ?? "",
      smtpHost: settings?.smtpHost ?? "",
      smtpPort: settings?.smtpPort ?? null,
      smtpUser: settings?.smtpUser ?? "",
      smtpPassword: settings?.smtpPassword ?? "",
      phone: settings?.phone ?? "",
      linkedin: settings?.linkedin ?? "",
      github: settings?.github ?? "",
      portfolio: settings?.portfolio ?? "",
      signature: settings?.signature ?? "",
      defaultResumeId: settings?.defaultResumeId ?? "",
      defaultTemplateId: settings?.defaultTemplateId ?? ""
    }
  });

  async function save(values: SettingsInput) {
    const response = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      toast({ title: "Settings were not saved", description: result.message, variant: "destructive" });
      return;
    }
    toast({ title: "Settings saved" });
    router.refresh();
  }

  return (
    <form className="space-y-5" onSubmit={form.handleSubmit(save)}>
      <div className="grid gap-5 md:grid-cols-2">
        <FormField label="Name" error={form.formState.errors.senderName?.message}>
          <Input {...form.register("senderName")} />
        </FormField>
        <FormField label="Email" error={form.formState.errors.senderEmail?.message}>
          <Input type="email" {...form.register("senderEmail")} />
        </FormField>
        <FormField label="SMTP Host" error={form.formState.errors.smtpHost?.message}>
          <Input placeholder="smtp.gmail.com" {...form.register("smtpHost")} />
        </FormField>
        <FormField label="SMTP Port" error={form.formState.errors.smtpPort?.message}>
          <Input type="number" placeholder="465" {...form.register("smtpPort")} />
        </FormField>
        <FormField label="SMTP Username" error={form.formState.errors.smtpUser?.message}>
          <Input type="email" placeholder="your@email.com" {...form.register("smtpUser")} />
        </FormField>
        <FormField label="SMTP Password / App Password" error={form.formState.errors.smtpPassword?.message}>
          <Input type="password" autoComplete="new-password" {...form.register("smtpPassword")} />
        </FormField>
        <FormField label="Phone" error={form.formState.errors.phone?.message}>
          <Input {...form.register("phone")} />
        </FormField>
        <FormField label="LinkedIn" error={form.formState.errors.linkedin?.message}>
          <Input {...form.register("linkedin")} />
        </FormField>
        <FormField label="GitHub" error={form.formState.errors.github?.message}>
          <Input {...form.register("github")} />
        </FormField>
        <FormField label="Portfolio" error={form.formState.errors.portfolio?.message}>
          <Input {...form.register("portfolio")} />
        </FormField>
        <FormField label="Default Resume" error={form.formState.errors.defaultResumeId?.message}>
          <Controller
            control={form.control}
            name="defaultResumeId"
            render={({ field }) => (
              <Select value={field.value ?? ""} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select default resume" />
                </SelectTrigger>
                <SelectContent>
                  {resumes.map((resume) => (
                    <SelectItem key={resume.id} value={resume.id}>
                      {resume.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>
        <FormField label="Default Template" error={form.formState.errors.defaultTemplateId?.message}>
          <Controller
            control={form.control}
            name="defaultTemplateId"
            render={({ field }) => (
              <Select value={field.value ?? ""} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select default template" />
                </SelectTrigger>
                <SelectContent>
                  {templates.map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>
      </div>
      <FormField label="Email Signature" error={form.formState.errors.signature?.message}>
        <div className="grid gap-3 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="rounded-md border bg-muted/40 p-3 text-sm text-muted-foreground">
              <p className="font-medium text-foreground">Suggested signature format</p>
              <pre className="mt-2 whitespace-pre-wrap font-sans text-sm">{DEFAULT_SIGNATURE}</pre>
            </div>
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => form.setValue("signature", DEFAULT_SIGNATURE, { shouldDirty: true, shouldValidate: true })}
              >
                <FileSignature className="h-4 w-4" />
                Use Default Signature
              </Button>
            </div>
          </div>
          <Textarea rows={8} {...form.register("signature")} />
        </div>
      </FormField>
      <div className="flex justify-end">
        <Button type="submit">
          <Save className="h-4 w-4" />
          Save Settings
        </Button>
      </div>
    </form>
  );
}
