import { startOfDay, startOfMonth, startOfWeek } from "date-fns";
import { prisma } from "@/lib/prisma";

export async function getDashboardData() {
  const now = new Date();
  const today = startOfDay(now);
  const week = startOfWeek(now);
  const month = startOfMonth(now);

  const [sentTotal, templates, resumes, todayCount, weekCount, monthCount, recentApplications] = await Promise.all([
    prisma.application.count({ where: { sentAt: { not: null } } }),
    prisma.emailTemplate.count(),
    prisma.resume.count(),
    prisma.application.count({ where: { sentAt: { gte: today } } }),
    prisma.application.count({ where: { sentAt: { gte: week } } }),
    prisma.application.count({ where: { sentAt: { gte: month } } }),
    prisma.application.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { resume: true, template: true, status: true }
    })
  ]);

  return { sentTotal, templates, resumes, todayCount, weekCount, monthCount, recentApplications };
}
