"use client";

import {
  CreditCard,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  ListOrdered,
  Settings,
  UserPen,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/contributions", label: "Donations", icon: ListOrdered },
  { href: "/dashboard/projects", label: "Projects", icon: FolderKanban },
  { href: "/dashboard/profile", label: "Profile", icon: UserPen },
  { href: "/dashboard/payments", label: "eSewa QR", icon: CreditCard },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export default function DashboardNav({ username }: { username?: string }) {
  const pathname = usePathname();

  return (
    <div className="border-b border-[#E9E3DC] bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <nav aria-label="Dashboard navigation" className="flex flex-wrap items-center gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#563B2E] text-white"
                    : "text-[#81766E] hover:bg-[#FAF8F4] hover:text-[#29231F]"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.75} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {username && (
          <Link
            href={`/creator/${username}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9E3DC] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-[#563B2E] transition-colors hover:border-[#A67C5B]"
          >
            <span>/creator/{username}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
