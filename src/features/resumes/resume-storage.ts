const allowedTypes = new Set(["application/pdf"]);

export async function prepareResumeFile(file: File) {
  if (!allowedTypes.has(file.type)) {
    throw new Error("Only PDF resumes are supported.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Resume must be smaller than 5MB.");
  }

  return {
    fileName: file.name,
    filePath: "database",
    fileData: Buffer.from(await file.arrayBuffer()),
    fileMimeType: file.type
  };
}

export async function deleteResumeFile(_filePath?: string) {
  void _filePath;
  return;
}
