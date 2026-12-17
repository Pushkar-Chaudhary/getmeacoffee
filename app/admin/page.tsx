import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdminUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { AbuseReport } from "@/models/AbuseReport";
import { Contribution } from "@/models/Contribution";
import { getPlatformSettings } from "@/models/PlatformSettings";
import { User } from "@/models/User";
import AdminConsoleClient, {
  type AdminContributionRow,
  type AdminReportRow,
  type AdminUserRow,
} from "./AdminConsoleClient";

export const metadata: Metadata = {
  title: "Admin Console",
  robots: { index: false, follow: false },
};

async function AdminContent() {
  const admin = await requireAdminUser();
  await connectToDatabase();

  const [usersDocs, contributionsDocs, reportsDocs, settings] = await Promise.all([
    User.find({})
      .select("name email role accountStatus emailVerifiedAt createdAt")
      .sort({ createdAt: -1 })
      .limit(50)
      .lean(),
    Contribution.find({})
      .select("transactionRef amount status supporterName isAnonymous createdAt")
      .sort({ createdAt: -1 })
      .limit(50)
      .lean(),
    AbuseReport.find({})
      .select("reporterEmail reason details status createdAt")
      .sort({ createdAt: -1 })
      .limit(30)
      .lean(),
    getPlatformSettings(),
  ]);

  const initialUsers: AdminUserRow[] = usersDocs.map((u) => ({
    _id: u._id.toString(),
    name: u.name,
    email: u.email,
    role: u.role,
    accountStatus: u.accountStatus,
    emailVerified: Boolean(u.emailVerifiedAt),
    createdAt: u.createdAt.toISOString(),
  }));

  const initialContributions: AdminContributionRow[] = contributionsDocs.map((c) => ({
    _id: c._id.toString(),
    transactionRef: c.transactionRef,
    amount: c.amount,
    status: c.status,
    supporterName: c.isAnonymous ? "Anonymous Supporter" : c.supporterName,
    createdAt: c.createdAt.toISOString(),
  }));

  const initialReports: AdminReportRow[] = reportsDocs.map((r) => ({
    _id: r._id.toString(),
    reporterEmail: r.reporterEmail,
    reason: r.reason,
    details: r.details,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <AdminConsoleClient
      currentAdminId={admin._id.toString()}
      initialUsers={initialUsers}
      initialContributions={initialContributions}
      initialReports={initialReports}
      initialSettings={settings}
    />
  );
}

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#A54A35]">
        Administration
      </p>
      <h1 className="font-display mt-1 text-3xl font-semibold text-[#292824]">
        Platform console
      </h1>
      <p className="mt-1.5 text-sm text-[#68665E]">
        Monitor eSewa donations, manage user accounts, review abuse reports,
        and configure limits.
      </p>

      <Suspense
        fallback={
          <div className="mt-8 h-96 animate-pulse rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF]" />
        }
      >
        <AdminContent />
      </Suspense>
    </div>
  );
}
