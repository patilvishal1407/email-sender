"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Copy, Eye, Plus, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { templateSchema, type TemplateInput } from "@/features/templates/templates.validation";
import { useToast } from "@/components/app/toast-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Template = TemplateInput & { id: string };

const templatePlaceholders = [
  { token: "{{role}}", label: "Selected role" },
  { token: "{{opportunityRole}}", label: "Opportunity role text" },
  { token: "{{senderName}}", label: "Sender name" },
  { token: "{{phone}}", label: "Phone" },
  { token: "{{senderEmail}}", label: "Sender email" },
  { token: "{{linkedin}}", label: "LinkedIn" },
  { token: "{{github}}", label: "GitHub" },
  { token: "{{portfolio}}", label: "Portfolio" },
  { token: "{{signature}}", label: "Full signature" }
];

const signaturePlaceholders = [
  "{{senderName}}",
  "{{phone}}",
  "{{senderEmail}}",
  "{{linkedin}}",
  "{{github}}",
  "{{portfolio}}"
];

export function TemplateManager({ templates }: { templates: Template[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [selected, setSelected] = React.useState<Template | null>(templates[0] ?? null);
  const [preview, setPreview] = React.useState<Template | null>(null);
  const form = useForm<TemplateInput>({
    resolver: zodResolver(templateSchema),
    values: selected ?? { name: "", subject: "", body: "" }
  });

  async function save(values: TemplateInput) {
    const response = await fetch(selected ? `/api/templates/${selected.id}` : "/api/templates", {
      method: selected ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      toast({ title: "Template was not saved", description: result.message, variant: "destructive" });
      return;
    }
    toast({ title: "Template saved" });
    setSelected(result.data);
    router.refresh();
  }

  async function remove(template: Template) {
    const response = await fetch(`/api/templates/${template.id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      toast({ title: "Template was not deleted", description: result.message, variant: "destructive" });
      return;
    }
    toast({ title: "Template deleted" });
    setSelected(null);
    router.refresh();
  }

  async function duplicate(template: Template) {
    const response = await fetch(`/api/templates/${template.id}/duplicate`, { method: "POST" });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      toast({ title: "Template was not duplicated", description: result.message, variant: "destructive" });
      return;
    }
    toast({ title: "Template duplicated" });
    setSelected(result.data);
    router.refresh();
  }

  function appendToBody(token: string) {
    const body = form.getValues("body");
    form.setValue("body", `${body}${body.endsWith("\n") || body.length === 0 ? "" : "\n"}${token}`, {
      shouldDirty: true,
      shouldValidate: true
    });
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Templates</CardTitle>
            <CardDescription>{templates.length} saved</CardDescription>
          </div>
          <Button size="icon" variant="outline" aria-label="Create template" onClick={() => setSelected(null)}>
            <Plus className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {templates.length ? (
            templates.map((template) => (
              <button
                type="button"
                key={template.id}
                className="w-full rounded-md border p-3 text-left text-sm hover:bg-muted"
                onClick={() => setSelected(template)}
              >
                <span className="font-medium">{template.name}</span>
                <span className="mt-1 block truncate text-muted-foreground">{template.subject}</span>
              </button>
            ))
          ) : (
            <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
              Create your first email template.
            </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{selected ? "Edit Template" : "Create Template"}</CardTitle>
          <CardDescription>Use placeholders like {"{{company}}"}, {"{{role}}"}, and {"{{signature}}"}.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-5" onSubmit={form.handleSubmit(save)}>
            <FormField label="Name" error={form.formState.errors.name?.message}>
              <Input {...form.register("name")} />
            </FormField>
            <FormField label="Subject" error={form.formState.errors.subject?.message}>
              <Input {...form.register("subject")} />
            </FormField>
            <FormField label="Body" error={form.formState.errors.body?.message}>
              <Textarea rows={12} {...form.register("body")} />
            </FormField>
            <div className="flex flex-wrap justify-end gap-2">
              {selected ? (
                <>
                  <Button type="button" variant="outline" onClick={() => setPreview(selected)}>
                    <Eye className="h-4 w-4" />
                    Preview
                  </Button>
                  <Button type="button" variant="outline" onClick={() => duplicate(selected)}>
                    <Copy className="h-4 w-4" />
                    Duplicate
                  </Button>
                  <Button type="button" variant="destructive" onClick={() => remove(selected)}>
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </>
              ) : null}
              <Button type="submit">
                <Save className="h-4 w-4" />
                Save
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Placeholders</CardTitle>
          <CardDescription>Click a placeholder to add it to the email body.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {templatePlaceholders.map((placeholder) => (
              <Button
                key={placeholder.token}
                type="button"
                variant="outline"
                size="sm"
                title={placeholder.label}
                onClick={() => appendToBody(placeholder.token)}
              >
                {placeholder.token}
              </Button>
            ))}
          </div>
          <div className="rounded-md border bg-muted/40 p-3 text-sm">
            <p className="font-medium">Signature supports- From Setting</p>
            <p className="mt-1 text-muted-foreground">{signaturePlaceholders.join(", ")}</p>
          </div>
        </CardContent>
      </Card>
      </div>

      <Dialog open={Boolean(preview)} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{preview?.name}</DialogTitle>
            <DialogDescription>{preview?.subject}</DialogDescription>
          </DialogHeader>
          <pre className="whitespace-pre-wrap rounded-md border bg-muted/40 p-4 font-sans text-sm leading-6">{preview?.body}</pre>
        </DialogContent>
      </Dialog>
    </div>
  );
}
