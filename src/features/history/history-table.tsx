import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import type { Application, ApplicationStatus, EmailTemplate, Resume } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/utils";

type Row = Application & {
  status: ApplicationStatus;
  resume: Resume;
  template: EmailTemplate;
};

type Props = {
  rows: Row[];
  total: number;
  page: number;
  pages: number;
  q: string;
  sort: string;
  direction: string;
};

const columns = [
  // ["company", "Company"],
  ["role", "Role"],
  ["email", "Email"],
  ["status", "Status"],
  ["sentAt", "Sent Date"]
] as const;

export function HistoryTable({ rows, total, page, pages, q, sort, direction }: Props) {
  const nextDirection = direction === "asc" ? "desc" : "asc";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Application History</CardTitle>
        <CardDescription>{total} recorded applications</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input name="q" defaultValue={q} className="pl-9" placeholder="Search company, role, email, or status" />
          </div>
          <input type="hidden" name="sort" value={sort} />
          <input type="hidden" name="direction" value={direction} />
          <Button type="submit">Search</Button>
        </form>

        <div className="overflow-x-auto rounded-md border">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-muted/70 text-left">
              <tr>
                {columns.map(([key, label]) => (
                  <th key={key} className="px-4 py-3 font-medium">
                    <Link
                      href={`/history?q=${encodeURIComponent(q)}&sort=${key}&direction=${sort === key ? nextDirection : "asc"}`}
                      className="hover:text-primary"
                    >
                      {label}
                    </Link>
                  </th>
                ))}
                <th className="px-4 py-3 font-medium">Resume</th>
                {/* <th className="px-4 py-3 font-medium">Template</th> */}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t">
                  {/* <td className="px-4 py-3 font-medium">{row.companyName}</td> */}
                  <td className="px-4 py-3">{row.jobRole}</td>
                  <td className="px-4 py-3">{row.hrEmail}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-secondary px-2 py-1 text-xs">{row.status.name}</span>
                  </td>
                  <td className="px-4 py-3">{formatDate(row.sentAt)}</td>
                  <td className="px-4 py-3">{row.resume.name}</td>
                  {/* <td className="px-4 py-3">{row.template.name}</td> */}
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">No applications match your search.</div>
          ) : null}
        </div>

        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {pages === 0 ? 0 : page} of {pages}
          </p>
          <div className="flex gap-2">
            <Button asChild variant="outline" size="sm" aria-disabled={page <= 1}>
              <Link href={`/history?q=${encodeURIComponent(q)}&sort=${sort}&direction=${direction}&page=${Math.max(1, page - 1)}`}>
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" aria-disabled={page >= pages}>
              <Link href={`/history?q=${encodeURIComponent(q)}&sort=${sort}&direction=${direction}&page=${Math.min(pages || 1, page + 1)}`}>
                Next
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
