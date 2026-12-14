"use client";

import { CupSoda, LayoutDashboard, LogOut, Menu, Shield, X } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export default function Navbar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    pathname === href ? "text-[#5B3828] font-semibold" : "text-[#29231F]/80 hover:text-[#5B3828]";

  return (
    <header className="sticky top-0 z-40 border-b border-[#ddcdb6] bg-[#f7f0e4]/95 backdrop-blur-md">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-[#29231F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3828] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F4] rounded-md"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#ddcdb6] bg-[#eee2ce] text-[#a45a3c]">
            <CupSoda className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            GetMeChiya
          </span>
          <span className="hidden rounded border border-[#E9E3DC] bg-white px-1.5 py-0.5 text-[11px] font-medium tracking-wide text-[#81766E] sm:inline-block">
            A little warmth goes a long way
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-7 text-sm md:flex">
          <Link href="/creators" className={`transition-colors ${isActive("/creators")}`}>
            Creators
          </Link>
          <Link href="/projects" className={`transition-colors ${isActive("/projects")}`}>
            Projects
          </Link>
          <Link href="/#how-it-works" className="text-[#29231F]/80 transition-colors hover:text-[#5B3828]">
            How it works
          </Link>

          {status === "loading" ? (
            <span className="h-8 w-24 animate-pulse rounded-md bg-[#EAE4DC]/70" />
          ) : session?.user ? (
            <div className="flex items-center gap-3 pl-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE4DC] bg-white px-3.5 py-2 text-sm font-medium text-[#29231F] transition-colors hover:border-[#A87958] hover:text-[#5B3828] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3828]"
              >
                <LayoutDashboard className="h-4 w-4 text-[#5B3828]" strokeWidth={1.75} />
                Dashboard
              </Link>
              {session.user.role === "admin" && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE4DC] bg-white px-3 py-2 text-sm font-medium text-[#5B3828] transition-colors hover:border-[#5B3828]"
                >
                  <Shield className="h-4 w-4" strokeWidth={1.75} />
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm text-[#81766E] transition-colors hover:text-[#29231F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3828]"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.75} />
                <span>Sign out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 pl-2">
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#29231F] transition-colors hover:text-[#5B3828]"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-[#5B3828] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#492C1E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3828] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F4]"
              >
                Start a page
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex items-center justify-center rounded-lg border border-[#EAE4DC] bg-white p-2 text-[#29231F] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="border-t border-[#EAE4DC] bg-[#FAF8F4] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm">
            <Link
              href="/creators"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 font-medium text-[#29231F]"
            >
              Creators
            </Link>
            <Link
              href="/projects"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 font-medium text-[#29231F]"
            >
              Projects
            </Link>
            <Link
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 font-medium text-[#29231F]"
            >
              How it works
            </Link>
            <div className="my-1 border-t border-[#EAE4DC]" />
            {session?.user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-[#EAE4DC] bg-white px-3.5 py-2.5 font-medium text-[#29231F]"
                >
                  Creator Dashboard
                </Link>
                {session.user.role === "admin" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg border border-[#EAE4DC] bg-white px-3.5 py-2.5 font-medium text-[#5B3828]"
                  >
                    Admin Console
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    signOut({ callbackUrl: "/" });
                  }}
                  className="py-2 text-left font-medium text-[#81766E]"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 font-medium text-[#29231F]"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-[#5B3828] px-4 py-2.5 text-center font-medium text-white"
                >
                  Start a page
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
