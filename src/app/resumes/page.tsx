import { ResumeManager } from "@/features/resumes/resume-manager";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ResumesPage() {
  const user = await requireUser();
  const resumes = await prisma.resume.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      name: true,
      fileName: true,
      filePath: true,
      isDefault: true,
      createdAt: true
    }
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Resume Management</h1>
        <p className="text-sm text-muted-foreground">Upload and manage resume PDFs used as email attachments.</p>
      </div>
      <ResumeManager resumes={resumes} />
    </div>
  );
}
