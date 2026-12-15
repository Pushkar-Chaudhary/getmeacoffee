"use client";

import { LayoutDashboard, LogOut, Menu, Shield, X } from "lucide-react";
import Image from "next/image";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export default function Navbar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    pathname === href ? "text-[#F1C978] font-semibold" : "text-[#FFF8EC]/85 hover:text-[#F1C978]";

  return (
    <header className="sticky top-0 z-40 border-b-4 border-[#A3422D] bg-[#38251D] text-[#FFF8EC] shadow-md">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-md text-[#FFF8EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F1C978] focus-visible:ring-offset-2 focus-visible:ring-offset-[#38251D]"
        >
          <span className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E0B796] bg-[#FFF8EC]">
            <Image src="/chiya-cup.svg" alt="" fill sizes="40px" className="object-cover" />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            GetMeChiya
          </span>
          <span className="hidden rounded border border-[#E0B796]/60 bg-[#56331F] px-1.5 py-0.5 text-[11px] font-medium tracking-wide text-[#E0D1BD] sm:inline-block">
            Chiya &amp; good company
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-7 text-sm md:flex">
          <Link href="/creators" className={`transition-colors ${isActive("/creators")}`}>
            Tea shops
          </Link>
          <Link href="/projects" className={`transition-colors ${isActive("/projects")}`}>
            Projects
          </Link>
          <Link href="/#how-it-works" className="text-[#29231F]/80 transition-colors hover:text-[#75452B]">
            How to share a cup
          </Link>

          {status === "loading" ? (
            <span className="h-8 w-24 animate-pulse rounded-md bg-[#D9C9B1]/70" />
          ) : session?.user ? (
            <div className="flex items-center gap-3 pl-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9C9B1] bg-[#FFF8EC] px-3.5 py-2 text-sm font-medium text-[#29231F] transition-colors hover:border-[#B86F48] hover:text-[#75452B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#75452B]"
              >
                <LayoutDashboard className="h-4 w-4 text-[#75452B]" strokeWidth={1.75} />
                Dashboard
              </Link>
              {session.user.role === "admin" && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9C9B1] bg-[#FFF8EC] px-3 py-2 text-sm font-medium text-[#75452B] transition-colors hover:border-[#75452B]"
                >
                  <Shield className="h-4 w-4" strokeWidth={1.75} />
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm text-[#756353] transition-colors hover:text-[#29231F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#75452B]"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.75} />
                <span>Sign out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 pl-2">
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#FFF8EC] transition-colors hover:text-[#F1C978]"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-[#A3422D] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#873823] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F1C978] focus-visible:ring-offset-2 focus-visible:ring-offset-[#38251D]"
              >
                Open a tea shop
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
          className="inline-flex items-center justify-center rounded-lg border border-[#E0B796]/60 bg-[#56331F] p-2 text-[#FFF8EC] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="border-t border-[#E0B796]/40 bg-[#38251D] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm">
            <Link
              href="/creators"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 font-medium text-[#FFF8EC]"
            >
              Tea shops
            </Link>
            <Link
              href="/projects"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 font-medium text-[#FFF8EC]"
            >
              Projects
            </Link>
            <Link
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 font-medium text-[#FFF8EC]"
            >
              How to share a cup
            </Link>
            <div className="my-1 border-t border-[#E0B796]/40" />
            {session?.user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-[#E0B796]/50 bg-[#56331F] px-3.5 py-2.5 font-medium text-[#FFF8EC]"
                >
                  Your tea shop
                </Link>
                {session.user.role === "admin" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg border border-[#D9C9B1] bg-[#FFF8EC] px-3.5 py-2.5 font-medium text-[#75452B]"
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
                  className="py-2 text-left font-medium text-[#756353]"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 font-medium text-[#FFF8EC]"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-[#A3422D] px-4 py-2.5 text-center font-medium text-white"
                >
                  Open a tea shop
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
