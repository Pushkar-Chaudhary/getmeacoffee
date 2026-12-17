import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import DashboardNav from "@/component/DashboardNav";
import { requireAuthenticatedUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { CreatorProfile } from "@/models/CreatorProfile";

export const metadata: Metadata = {
  title: "Creator Dashboard",
  robots: { index: false, follow: false },
};

async function DashboardHeaderGuard() {
  const user = await requireAuthenticatedUser();
  await connectToDatabase();
  const profile = await CreatorProfile.findOne({ userId: user._id })
    .select("username")
    .lean();

  return <DashboardNav username={profile?.username} />;
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#FBF9F5]">
      <Suspense
        fallback={
          <div className="h-14 border-b border-[#EAE6DE] bg-[#FFFFFF]" />
        }
      >
        <DashboardHeaderGuard />
      </Suspense>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</div>
    </div>
  );
}
