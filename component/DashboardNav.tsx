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
  { href: "/dashboard/contributions", label: "Cups shared", icon: ListOrdered },
  { href: "/dashboard/projects", label: "Projects", icon: FolderKanban },
  { href: "/dashboard/profile", label: "Your shop", icon: UserPen },
  { href: "/dashboard/payments", label: "eSewa QR", icon: CreditCard },
  { href: "/dashboard/settings", label: "Shop settings", icon: Settings },
];

export default function DashboardNav({ username }: { username?: string }) {
  const pathname = usePathname();

  return (
    <div className="border-b border-[#EAE6DE] bg-[#FFFFFF]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <nav aria-label="Tea shop dashboard" className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pb-1">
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
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  active
                    ? "border-[#292824] text-[#292824]"
                    : "border-transparent text-[#68665E] hover:border-[#A54A35] hover:text-[#292824]"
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
            className="hidden shrink-0 items-center gap-1.5 border-l border-[#EAE6DE] pl-3 text-xs font-medium text-[#292824] transition-colors hover:text-[#292824] sm:inline-flex"
          >
            <span>/creator/{username}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
