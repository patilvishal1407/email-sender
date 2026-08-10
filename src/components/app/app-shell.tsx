import Link from "next/link";
import { BriefcaseBusiness, FileText, History, LayoutDashboard, MailPlus, Settings, Shield, StickyNote } from "lucide-react";
import { LogoutButton } from "@/components/app/logout-button";
import { ThemeToggle } from "@/components/app/theme-toggle";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/applications/new", label: "New Application", icon: MailPlus },
  { href: "/history", label: "History", icon: History },
  { href: "/templates", label: "Templates", icon: StickyNote },
  { href: "/resumes", label: "Resumes", icon: FileText },
  { href: "/settings", label: "Settings", icon: Settings }
];

export async function AppShell({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const items = user?.role === "ADMIN" ? [...navItems, { href: "/admin", label: "Admin", icon: Shield }] : navItems;
  const isAuthPage = !user;

  return (
    <div className="min-h-screen bg-muted/30">
      {user ? (
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r bg-background p-4 lg:block">
        <Link href="/" className="mb-8 flex items-center gap-3 px-2 text-lg font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <BriefcaseBusiness className="h-5 w-5" />
          </span>
          Job Mailer
        </Link>
        <nav className="space-y-1">
          {items.map((item) => (
            <Button key={item.href} asChild variant="ghost" className="w-full justify-start">
              <Link href={item.href}>
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            </Button>
          ))}
        </nav>
      </aside>
      ) : null}
      <div className={user ? "lg:pl-64" : ""}>
        <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link href="/" className="flex items-center gap-2 font-semibold lg:hidden">
              <BriefcaseBusiness className="h-5 w-5 text-primary" />
              Job Mailer
            </Link>
            {user ? (
            <nav className="hidden gap-1 md:flex lg:hidden">
              {items.slice(1, 5).map((item) => (
                <Button key={item.href} asChild variant="ghost" size="sm">
                  <Link href={item.href}>
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                </Button>
              ))}
            </nav>
            ) : null}
            <div className="ml-auto flex items-center gap-2">
              {user ? (
                <>
                  <div className="hidden text-right text-sm sm:block">
                    <p className="font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.role === "ADMIN" ? "Admin" : user.email}</p>
                  </div>
                  <LogoutButton />
                </>
              ) : isAuthPage ? (
                <div className="flex gap-2">
                  <Button asChild variant="ghost" size="sm">
                    <Link href="/login">Login</Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link href="/signup">Sign Up</Link>
                  </Button>
                </div>
              ) : null}
              <ThemeToggle />
            </div>
          </div>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
