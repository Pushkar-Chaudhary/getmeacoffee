import Link from "next/link";
import { Suspense } from "react";
import { requireAuthenticatedUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { formatDateNp, formatNpr } from "@/lib/format";
import { Contribution } from "@/models/Contribution";
import { CreatorProfile, isCreatorEsewaReady } from "@/models/CreatorProfile";
import VerifyEmailBanner from "./VerifyEmailBanner";

async function DashboardOverviewContent() {
  const user = await requireAuthenticatedUser();
  await connectToDatabase();

  const profile = await CreatorProfile.findOne({ userId: user._id })
    .select("username displayName esewaConfig")
    .lean();

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [
    verifiedStats,
    pendingStats,
    rejectedStats,
    monthlyStats,
    monthlyTrendRows,
    recentDonations,
  ] = await Promise.all([
    Contribution.aggregate<{ totalAmount: number; count: number }>([
      { $match: { creatorUserId: user._id, status: "VERIFIED" } },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]),
    Contribution.aggregate<{ totalAmount: number; count: number }>([
      { $match: { creatorUserId: user._id, status: "PENDING" } },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]),
    Contribution.countDocuments({ creatorUserId: user._id, status: "REJECTED" }),
    Contribution.aggregate<{ totalAmount: number; count: number }>([
      {
        $match: {
          creatorUserId: user._id,
          status: "VERIFIED",
          createdAt: { $gte: monthStart },
        },
      },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]),
    Contribution.aggregate<{
      _id: { year: number; month: number };
      totalAmount: number;
      count: number;
    }>([
      {
        $match: {
          creatorUserId: user._id,
          status: "VERIFIED",
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]),
    Contribution.find({ creatorUserId: user._id })
      .select("supporterName amount transactionRef status message isAnonymous createdAt")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const totalVerified = verifiedStats[0]?.totalAmount ?? 0;
  const totalVerifiedCount = verifiedStats[0]?.count ?? 0;
  const pendingCount = pendingStats[0]?.count ?? 0;
  const pendingTotal = pendingStats[0]?.totalAmount ?? 0;
  const monthlyEarnings = monthlyStats[0]?.totalAmount ?? 0;

  const monthLookup = new Map<string, { totalAmount: number; count: number }>();
  for (const row of monthlyTrendRows) {
    monthLookup.set(`${row._id.year}-${row._id.month}`, {
      totalAmount: row.totalAmount,
      count: row.count,
    });
  }

  const trendSeries = Array.from({ length: 6 }, (_, idx) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
    const entry = monthLookup.get(key);
    return {
      label: d.toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
      totalAmount: entry?.totalAmount ?? 0,
      count: entry?.count ?? 0,
    };
  });

  const maxTrend = Math.max(1, ...trendSeries.map((m) => m.totalAmount));
  const esewaReady = profile ? isCreatorEsewaReady(profile) : false;

  return (
    <div>
      {!user.emailVerifiedAt && <VerifyEmailBanner email={user.email} />}

      {!esewaReady && (
        <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-[#292824]">
              Put your eSewa QR on the counter to receive chiya orders
            </p>
            <p className="mt-0.5 text-xs text-[#68665E]">
              Upload your personal eSewa QR code, phone number, and display name.
            </p>
          </div>
          <Link
            href="/dashboard/payments"
            className="shrink-0 rounded-lg bg-[#292824] px-4 py-2 text-xs font-medium text-white hover:bg-[#292824]"
          >
            Configure eSewa QR
          </Link>
        </div>
      )}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A54A35]">
            Your tea shop
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold text-[#292824]">
            Welcome back, {profile?.displayName ?? user.name}
          </h1>
        </div>
        {profile?.username && (
          <div className="flex items-center gap-2.5">
            <Link
              href={`/creator/${profile.username}`}
              className="rounded-lg border border-[#EAE6DE] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#292824] hover:border-[#A54A35]"
            >
              View public page
            </Link>
            <Link
              href="/dashboard/contributions"
              className="rounded-lg bg-[#292824] px-4 py-2 text-sm font-medium text-white hover:bg-[#292824]"
            >
              Review cups ({pendingCount})
            </Link>
          </div>
        )}
      </div>

      {/* KPI Cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-5">
          <p className="text-xs font-medium text-[#68665E]">Total chiya shared</p>
          <p className="font-display mt-2 text-2xl font-semibold text-[#292824]">
            {formatNpr(totalVerified)}
          </p>
          <p className="mt-1 text-xs text-[#68665E]">
            {totalVerifiedCount} confirmed {totalVerifiedCount === 1 ? "cup" : "cups"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-5">
          <p className="text-xs font-medium text-[#68665E]">Waiting for a look</p>
          <p className="font-display mt-2 text-2xl font-semibold text-[#292824]">
            {pendingCount}
          </p>
          <p className="mt-1 text-xs text-[#68665E]">
            {pendingTotal > 0
              ? `${formatNpr(pendingTotal)} waiting for your eSewa check`
              : "Nothing waiting today"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-5">
          <p className="text-xs font-medium text-[#68665E]">This month’s confirmed cups</p>
          <p className="font-display mt-2 text-2xl font-semibold text-[#292824]">
            {formatNpr(monthlyEarnings)}
          </p>
          <p className="mt-1 text-xs text-[#68665E]">
            Confirmed in {now.toLocaleDateString("en-US", { month: "long" })}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-5">
          <p className="text-xs font-medium text-[#68665E]">Couldn’t confirm</p>
          <p className="font-display mt-2 text-2xl font-semibold text-[#292824]">
            {rejectedStats}
          </p>
          <p className="mt-1 text-xs text-[#68665E]">Unconfirmed submissions</p>
        </div>
      </div>

      {/* Analytics */}
      <section className="mt-8 rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6">
        <h2 className="font-display text-lg font-semibold text-[#292824]">
          Cups shared over the last six months
        </h2>
        <p className="mt-1 text-xs text-[#68665E]">
          Only cups you’ve confirmed in eSewa appear here.
        </p>

        <div className="mt-6 space-y-3">
          {trendSeries.map((row) => {
            const widthPct =
              row.totalAmount > 0
                ? Math.max(6, Math.round((row.totalAmount / maxTrend) * 100))
                : 0;

            return (
              <div
                key={row.label}
                className="grid grid-cols-[64px_1fr_96px] items-center gap-3 text-xs"
              >
                <span className="font-medium text-[#68665E]">{row.label}</span>
                <div className="h-3 overflow-hidden rounded-full bg-[#FBF9F5]">
                  <div
                    className="h-full rounded-full bg-[#292824]"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
                <span className="text-right font-semibold text-[#292824]">
                  {formatNpr(row.totalAmount)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent activity */}
      <section className="mt-8 rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#292824]">
            Recent cups shared
          </h2>
          <Link
            href="/dashboard/contributions"
            className="text-xs font-medium text-[#292824] hover:underline"
          >
            Check the order book
          </Link>
        </div>

        {recentDonations.length === 0 ? (
          <div className="mt-6 rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] p-6 text-center">
            <p className="text-sm text-[#68665E]">
              No cups shared yet. Put your shop link out there
              {profile?.username ? ` (/creator/${profile.username})` : ""} to start
              and friends can stop by.
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#EAE6DE] text-xs text-[#68665E]">
                  <th className="py-2.5 pr-4 font-medium">Chiya friend</th>
                  <th className="py-2.5 pr-4 font-medium">Amount</th>
                  <th className="py-2.5 pr-4 font-medium">eSewa Ref</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE6DE]">
                {recentDonations.map((item) => (
                  <tr key={item._id.toString()}>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-[#292824]">
                        {item.isAnonymous
                          ? "A quiet chiya friend"
                          : item.supporterName}
                      </p>
                      {item.message && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-[#68665E]">
                          {item.message}
                        </p>
                      )}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-[#292824]">
                      {formatNpr(item.amount)}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-[#68665E]">
                      {item.transactionRef}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusPill status={item.status} />
                    </td>
                    <td className="py-3 text-xs text-[#68665E]">
                      {formatDateNp(item.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const classes =
    status === "VERIFIED"
      ? "border-[#657451]/40 bg-[#657451]/10 text-[#465638]"
      : status === "PENDING"
        ? "border-amber-200 bg-amber-50 text-amber-800"
        : "border-red-200 bg-red-50 text-red-800";

  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${classes}`}
    >
      {status === "VERIFIED" ? "Confirmed" : status === "PENDING" ? "Needs a look" : "Not confirmed"}
    </span>
  );
}

export default function DashboardOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-12 w-72 animate-pulse rounded-lg bg-[#EAE6DE]/60" />
          <div className="grid gap-4 sm:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF]"
              />
            ))}
          </div>
        </div>
      }
    >
      <DashboardOverviewContent />
    </Suspense>
  );
}
