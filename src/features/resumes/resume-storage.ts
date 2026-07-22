import fs from "node:fs/promises";
import path from "node:path";

const uploadDir = path.join(process.cwd(), "public", "uploads", "resumes");
const allowedTypes = new Set(["application/pdf"]);

export async function saveResumeFile(file: File) {
  if (!allowedTypes.has(file.type)) {
    throw new Error("Only PDF resumes are supported.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Resume must be smaller than 5MB.");
  }

  await fs.mkdir(uploadDir, { recursive: true });

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const storedName = `${Date.now()}-${safeName}`;
  const absolutePath = path.join(uploadDir, storedName);
  const bytes = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(absolutePath, bytes);

  return {
    fileName: file.name,
    filePath: `/uploads/resumes/${storedName}`
  };
}

export async function deleteResumeFile(filePath: string) {
  const relative = filePath.replace(/^\//, "");
  const absolutePath = path.normalize(path.join(process.cwd(), "public", relative));
  if (!absolutePath.startsWith(uploadDir)) {
    throw new Error("Invalid resume path.");
  }

  await fs.rm(absolutePath, { force: true });
}
