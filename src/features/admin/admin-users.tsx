"use client";

import { ShieldCheck, ShieldOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/app/toast-provider";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "USER";
  status: "ACTIVE" | "DISABLED";
  createdAt: Date;
  _count: {
    resumes: number;
    templates: number;
    applications: number;
  };
};

export function AdminUsers({ users, currentUserId }: { users: AdminUser[]; currentUserId: string }) {
  const router = useRouter();
  const { toast } = useToast();

  async function setStatus(userId: string, status: "ACTIVE" | "DISABLED") {
    const response = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      toast({ title: "Account was not updated", description: result.message, variant: "destructive" });
      return;
    }
    toast({ title: "Account updated" });
    router.refresh();
  }

  return (
    <div className="overflow-hidden rounded-md border bg-background">
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-muted/60 text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-medium">User</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Assets</th>
            <th className="px-4 py-3 font-medium">Joined</th>
            <th className="px-4 py-3 text-right font-medium">Action</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-b last:border-0">
              <td className="px-4 py-3">
                <p className="font-medium">
                  {user.name} {user.role === "ADMIN" ? <span className="text-xs text-primary">Admin</span> : null}
                </p>
                <p className="text-muted-foreground">{user.email}</p>
              </td>
              <td className="px-4 py-3">{user.status}</td>
              <td className="px-4 py-3 text-muted-foreground">
                {user._count.resumes} resumes / {user._count.templates} templates / {user._count.applications} apps
              </td>
              <td className="px-4 py-3 text-muted-foreground">{formatDate(user.createdAt)}</td>
              <td className="px-4 py-3 text-right">
                {user.id === currentUserId ? (
                  <span className="text-xs text-muted-foreground">Current account</span>
                ) : user.status === "ACTIVE" ? (
                  <Button type="button" variant="outline" size="sm" onClick={() => setStatus(user.id, "DISABLED")}>
                    <ShieldOff className="h-4 w-4" />
                    Disable
                  </Button>
                ) : (
                  <Button type="button" variant="outline" size="sm" onClick={() => setStatus(user.id, "ACTIVE")}>
                    <ShieldCheck className="h-4 w-4" />
                    Enable
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
