"use client";

import * as React from "react";
import { CheckCircle2, FileUp, Pencil, Star, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/app/toast-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { RoleNameInput } from "@/features/roles/role-name-input";
import { getRoleOptions, normalizeRoleName } from "@/features/roles/role-options";
import { formatDate } from "@/lib/utils";

type Resume = {
  id: string;
  name: string;
  fileName: string;
  filePath: string;
  isDefault: boolean;
  createdAt: Date;
};

export function ResumeManager({ resumes }: { resumes: Resume[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = React.useState(0);
  const [uploading, setUploading] = React.useState(false);
  const [replacingId, setReplacingId] = React.useState("");
  const [editingId, setEditingId] = React.useState("");
  const [editingName, setEditingName] = React.useState("");
  const replaceInputs = React.useRef<Record<string, HTMLInputElement | null>>({});
  const roleOptions = React.useMemo(() => getRoleOptions(resumes.map((resume) => resume.name)), [resumes]);
  const matchingResume = resumes.find((resume) => normalizeRoleName(resume.name) === normalizeRoleName(name));

  async function upload(event: React.FormEvent) {
    event.preventDefault();
    if (!file || !name.trim()) {
      toast({ title: "Upload needs a name and PDF", variant: "destructive" });
      return;
    }

    setUploading(true);
    const form = new FormData();
    form.append("name", name);
    form.append("file", file);

    const response = await fetch(matchingResume ? `/api/resumes/${matchingResume.id}` : "/api/resumes", {
      method: matchingResume ? "PATCH" : "POST",
      body: form
    });
    const result = await response.json();
    setUploading(false);

    if (!response.ok || !result.ok) {
      toast({
        title: matchingResume ? "Resume was not updated" : "Resume was not uploaded",
        description: result.message,
        variant: "destructive"
      });
      return;
    }

    toast({ title: matchingResume ? "Resume updated" : "Resume uploaded" });
    setName("");
    setFile(null);
    setFileInputKey((key) => key + 1);
    router.refresh();
  }

  async function replaceFile(resume: Resume, nextFile: File | null) {
    if (!nextFile) return;

    setReplacingId(resume.id);
    const form = new FormData();
    form.append("name", resume.name);
    form.append("file", nextFile);

    const response = await fetch(`/api/resumes/${resume.id}`, { method: "PATCH", body: form });
    const result = await response.json();
    setReplacingId("");

    if (!response.ok || !result.ok) {
      toast({ title: "Resume was not updated", description: result.message, variant: "destructive" });
      return;
    }

    toast({ title: "Resume updated", description: `${resume.name} now uses ${nextFile.name}.` });
    router.refresh();
  }

  async function rename(id: string) {
    const response = await fetch(`/api/resumes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editingName })
    });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      toast({ title: "Resume was not renamed", description: result.message, variant: "destructive" });
      return;
    }
    setEditingId("");
    toast({ title: "Resume renamed" });
    router.refresh();
  }

  async function setDefault(id: string) {
    const response = await fetch(`/api/resumes/${id}/default`, { method: "POST" });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      toast({ title: "Default resume was not changed", description: result.message, variant: "destructive" });
      return;
    }
    toast({ title: "Default resume updated" });
    router.refresh();
  }

  async function remove(id: string) {
    const response = await fetch(`/api/resumes/${id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      toast({ title: "Resume was not deleted", description: result.message, variant: "destructive" });
      return;
    }
    toast({ title: "Resume deleted" });
    router.refresh();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>{matchingResume ? "Update Resume" : "Upload Resume"}</CardTitle>
          <CardDescription>
            {matchingResume
              ? `Uploading a PDF for ${matchingResume.name} will replace the saved resume for that role.`
              : "Select an existing role or type a new one before uploading the PDF."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={upload}>
            <FormField label="Role / Resume Name">
              <RoleNameInput
                id="resume-role-options"
                value={name}
                options={roleOptions}
                placeholder="Full Stack Developer"
                onChange={setName}
              />
            </FormField>
            <FormField label="PDF File">
              <Input
                key={fileInputKey}
                type="file"
                accept="application/pdf"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              />
            </FormField>
            <Button type="submit" className="w-full" disabled={uploading}>
              <FileUp className="h-4 w-4" />
              {uploading ? (matchingResume ? "Updating..." : "Uploading...") : matchingResume ? "Update Resume" : "Upload"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Saved Resumes</CardTitle>
          <CardDescription>Names should match the role used while sending applications.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {resumes.length ? (
            resumes.map((resume) => (
              <div key={resume.id} className="rounded-md border p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    {editingId === resume.id ? (
                      <div className="flex max-w-md gap-2">
                        <Input value={editingName} onChange={(event) => setEditingName(event.target.value)} />
                        <Button type="button" size="icon" aria-label="Save resume name" onClick={() => rename(resume.id)}>
                          <CheckCircle2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <p className="truncate font-medium">
                          {resume.name}
                          {resume.isDefault ? <span className="ml-2 text-xs text-primary">Default</span> : null}
                        </p>
                        <p className="truncate text-sm text-muted-foreground">
                          {resume.fileName}
                           {/* - Uploaded {formatDate(resume.createdAt)} */}
                        </p>
                      </>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Input
                      ref={(element) => {
                        replaceInputs.current[resume.id] = element;
                      }}
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      aria-label={`Choose replacement PDF for ${resume.name}`}
                      onChange={(event) => {
                        const nextFile = event.target.files?.[0] ?? null;
                        event.target.value = "";
                        void replaceFile(resume, nextFile);
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      aria-label={`Replace PDF for ${resume.name}`}
                      disabled={replacingId === resume.id}
                      onClick={() => replaceInputs.current[resume.id]?.click()}
                    >
                      <FileUp className="h-4 w-4" />
                      {/* {replacingId === resume.id ? "Replacing..." : "Replace PDF"} */}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Rename resume"
                      onClick={() => {
                        setEditingId(resume.id);
                        setEditingName(resume.name);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="outline" size="icon" aria-label="Set default resume" onClick={() => setDefault(resume.id)}>
                      <Star className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="destructive" size="icon" aria-label="Delete resume" onClick={() => remove(resume.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
              Upload a resume before sending applications.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
