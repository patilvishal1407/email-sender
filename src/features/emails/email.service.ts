import fs from "node:fs";
import path from "node:path";
import nodemailer from "nodemailer";
import type { Resume } from "@prisma/client";

export type SendJobEmailInput = {
  to: string;
  subject: string;
  body: string;
  resume: Resume;
};

export async function sendJobEmail(input: SendJobEmailInput) {
  const user = process.env.EMAIL;
  const pass = process.env.APP_PASSWORD;

  if (!user || !pass) {
    throw new Error("SMTP credentials are missing. Set EMAIL and APP_PASSWORD.");
  }

  const resumePath = input.resume.filePath.startsWith("https://")
    ? input.resume.filePath
    : path.join(process.cwd(), "public", input.resume.filePath.replace(/^\//, ""));

  if (!input.resume.filePath.startsWith("https://") && !fs.existsSync(resumePath)) {
    throw new Error("Selected resume file could not be found.");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass }
  });

  await transporter.sendMail({
    from: user,
    to: input.to,
    subject: input.subject,
    text: input.body,
    attachments: [
      {
        filename: input.resume.fileName,
        path: resumePath
      }
    ]
  });
}
