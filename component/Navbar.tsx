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
    pathname === href ? "font-semibold text-[#292824]" : "text-[#68665E] hover:text-[#A54A35]";

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAE6DE] bg-[#FBF9F5]/95 text-[#292824] backdrop-blur">
      <nav aria-label="Primary navigation" className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
        <Link href="/" className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A54A35]">
          <span className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F4E7C1]">
            <Image src="/chiya-cup.svg" alt="" fill sizes="36px" className="object-cover" />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">GetMeChiya</span>
        </Link>

        <div className="hidden items-center gap-7 text-sm md:flex">
          <Link href="/creators" className={`transition-colors ${isActive("/creators")}`}>Discover</Link>
          <Link href="/projects" className={`transition-colors ${isActive("/projects")}`}>Projects</Link>
          {status === "loading" ? <span className="h-8 w-20 animate-pulse rounded-full bg-[#EEEAE2]" /> : session?.user ? (
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-[#55534C] transition hover:bg-white hover:text-[#292824]"><LayoutDashboard className="h-4 w-4" />Dashboard</Link>
              {session.user.role === "admin" && <Link href="/admin" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-[#55534C] hover:bg-white"><Shield className="h-4 w-4" />Admin</Link>}
              <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className="inline-flex items-center gap-1.5 px-2 py-2 text-sm text-[#6B685F] hover:text-[#292824]"><LogOut className="h-4 w-4" /><span>Sign out</span></button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link href="/login" className="font-medium text-[#55534C] hover:text-[#A54A35]">Log in</Link>
              <Link href="/signup" className="rounded-full bg-[#F3C84B] px-4 py-2.5 text-sm font-semibold text-[#292824] transition hover:bg-[#EAB92F]">Join the community</Link>
            </div>
          )}
        </div>

        <button type="button" onClick={() => setMobileOpen((prev) => !prev)} aria-expanded={mobileOpen} aria-label="Toggle navigation menu" className="inline-flex items-center justify-center rounded-full p-2 text-[#55534C] hover:bg-white md:hidden">
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {mobileOpen && <div className="border-t border-[#EAE6DE] bg-[#FBF9F5] px-5 py-4 md:hidden">
        <div className="flex flex-col gap-3 text-sm">
          <Link href="/creators" onClick={() => setMobileOpen(false)} className="py-1.5 font-medium text-[#55534C]">Discover creators</Link>
          <Link href="/projects" onClick={() => setMobileOpen(false)} className="py-1.5 font-medium text-[#55534C]">Projects</Link>
          <div className="my-1 border-t border-[#EAE6DE]" />
          {session?.user ? <>
            <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="py-1.5 font-medium text-[#55534C]">Your dashboard</Link>
            {session.user.role === "admin" && <Link href="/admin" onClick={() => setMobileOpen(false)} className="py-1.5 font-medium text-[#55534C]">Admin</Link>}
            <button type="button" onClick={() => { setMobileOpen(false); signOut({ callbackUrl: "/" }); }} className="py-1.5 text-left font-medium text-[#6B685F]">Sign out</button>
          </> : <>
            <Link href="/login" onClick={() => setMobileOpen(false)} className="py-1.5 font-medium text-[#55534C]">Log in</Link>
            <Link href="/signup" onClick={() => setMobileOpen(false)} className="rounded-full bg-[#F3C84B] px-4 py-2.5 text-center font-semibold text-[#292824]">Join the community</Link>
          </>}
        </div>
      </div>}
    </header>
  );
}
