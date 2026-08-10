import fs from "node:fs";
import path from "node:path";
import nodemailer from "nodemailer";
import type { Resume, Settings } from "@prisma/client";

export type SendJobEmailInput = {
  to: string;
  subject: string;
  body: string;
  resume: Resume;
  settings: Settings;
};

export async function sendJobEmail(input: SendJobEmailInput) {
  const user = input.settings.smtpUser || input.settings.senderEmail || "";
  const pass = input.settings.smtpPassword || "";
  const host = input.settings.smtpHost || "";
  const port = input.settings.smtpPort || 465;

  if (!host || !user || !pass) {
    throw new Error("SMTP credentials are missing. Add SMTP host, username, and password in Settings.");
  }

  const resumePath = path.join(process.cwd(), "public", input.resume.filePath.replace(/^\//, ""));
  const hasDatabaseFile = Boolean(input.resume.fileData);

  if (!hasDatabaseFile && !input.resume.filePath.startsWith("https://") && !fs.existsSync(resumePath)) {
    throw new Error("Selected resume file could not be found.");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  });

  await transporter.sendMail({
    from: input.settings.senderEmail || user,
    to: input.to,
    subject: input.subject,
    text: input.body,
    attachments: [
      {
        filename: input.resume.fileName,
        content: input.resume.fileData ? Buffer.from(input.resume.fileData) : undefined,
        path: input.resume.fileData ? undefined : input.resume.filePath.startsWith("https://") ? input.resume.filePath : resumePath,
        contentType: input.resume.fileMimeType ?? "application/pdf"
      }
    ]
  });
}
