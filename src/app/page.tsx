import Link from "next/link";
import { ArrowRight, CalendarDays, FileText, MailCheck, MailPlus, StickyNote } from "lucide-react";
import { getDashboardData } from "@/features/dashboard/dashboard.queries";
import { requireUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  let data: Awaited<ReturnType<typeof getDashboardData>> | null = null;
  let setupError = "";

  try {
    data = await getDashboardData(user.id);
  } catch {
    setupError = "Connect PostgreSQL, run Prisma migrations, then seed the database to unlock the dashboard.";
  }

  const stats = [
    { label: "Applications Sent", value: data?.sentTotal ?? 0, icon: MailCheck },
    { label: "Templates", value: data?.templates ?? 0, icon: StickyNote },
    { label: "Resumes", value: data?.resumes ?? 0, icon: FileText },
    { label: "Today's Applications", value: data?.todayCount ?? 0, icon: CalendarDays }
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Track outreach volume, reusable assets, and recent sends.</p>
        </div>
        <Button asChild>
          <Link href="/applications/new">
            <MailPlus className="h-4 w-4" />
            New Application
          </Link>
        </Button>
      </div>

      {setupError ? (
        <Card className="border-accent bg-accent/35">
          <CardHeader>
            <CardTitle>Database setup required</CardTitle>
            <CardDescription>{setupError}</CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
              <stat.icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest applications created or sent.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data?.recentApplications.length ? (
              data.recentApplications.map((application) => (
                <div
                  key={application.id}
                  className="flex flex-col justify-between gap-2 rounded-md border p-3 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-medium">{application.companyName}</p>
                    <p className="text-sm text-muted-foreground">
                      {application.jobRole} - {application.hrEmail}
                    </p>
                  </div>
                  <div className="text-sm text-muted-foreground">{formatDate(application.sentAt ?? application.createdAt)}</div>
                </div>
              ))
            ) : (
              <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
                Sent applications will appear here.
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Application Pace</CardTitle>
              <CardDescription>Current sending cadence.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <Metric label="Today" value={data?.todayCount ?? 0} />
              <Metric label="This week" value={data?.weekCount ?? 0} />
              <Metric label="This month" value={data?.monthCount ?? 0} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Jump into the next setup or sending task.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2">
              <QuickAction href="/templates" label="Manage templates" />
              <QuickAction href="/resumes" label="Upload resume" />
              <QuickAction href="/settings" label="Update sender settings" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between rounded-md bg-muted px-3 py-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

function QuickAction({ href, label }: { href: string; label: string }) {
  return (
    <Button asChild variant="outline" className="justify-between">
      <Link href={href}>
        {label}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </Button>
  );
}
