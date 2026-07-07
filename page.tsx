"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/Button";

export function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const navLink = (href: string, label: string) => (
    <Link
      href={href}
      className={`text-sm transition-colors ${
        pathname === href ? "text-amber" : "text-text-muted hover:text-text-primary"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-canvas/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-display text-lg font-semibold tracking-tight text-text-primary">
            bug<span className="text-amber">pilot</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {user && navLink("/dashboard", "Dashboard")}
          {user && navLink("/analyze", "Analyze")}
          {user && navLink("/history", "History")}
          {user && navLink("/repos", "Repos")}
          {user?.is_admin && navLink("/admin", "Admin")}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden font-display text-xs text-text-faint sm:inline">
                {user.email}
              </span>
              <Button variant="ghost" onClick={logout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost">Log in</Button>
              </Link>
              <Link href="/signup">
                <Button variant="primary">Sign up free</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
