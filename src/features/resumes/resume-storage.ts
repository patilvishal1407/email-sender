import fs from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";

const uploadDir = path.join(process.cwd(), "public", "uploads", "resumes");
const allowedTypes = new Set(["application/pdf"]);
const blobPrefix = "resumes";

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

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`${blobPrefix}/${storedName}`, file, {
      access: "public",
      addRandomSuffix: false
    });

    return {
      fileName: file.name,
      filePath: blob.url
    };
  }

  const absolutePath = path.join(uploadDir, storedName);
  const bytes = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(absolutePath, bytes);

  return {
    fileName: file.name,
    filePath: `/uploads/resumes/${storedName}`
  };
}

export async function deleteResumeFile(filePath: string) {
  if (filePath.startsWith("https://")) {
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      await del(filePath);
    }
    return;
  }

  const relative = filePath.replace(/^\//, "");
  const absolutePath = path.normalize(path.join(process.cwd(), "public", relative));
  if (!absolutePath.startsWith(uploadDir)) {
    throw new Error("Invalid resume path.");
  }

  await fs.rm(absolutePath, { force: true });
}
