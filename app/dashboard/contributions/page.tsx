import { Suspense } from "react";
import { requireAuthenticatedUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { Contribution } from "@/models/Contribution";
import ContributionsClient, {
  type DashboardContributionRow,
} from "./ContributionsClient";

async function ContributionsLoader() {
  const user = await requireAuthenticatedUser();
  await connectToDatabase();

  const docs = await Contribution.find({ creatorUserId: user._id })
    .select(
      "supporterName amount currency transactionRef message isAnonymous screenshotKey status verifiedAt rejectedAt rejectionReason createdAt"
    )
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  const initialRows: DashboardContributionRow[] = docs.map((c) => ({
    _id: c._id.toString(),
    supporterName: c.isAnonymous ? "Anonymous Supporter" : c.supporterName,
    amount: c.amount,
    currency: c.currency,
    transactionRef: c.transactionRef,
    message: c.message,
    isAnonymous: c.isAnonymous,
    hasScreenshot: Boolean(c.screenshotKey),
    status: c.status,
    verifiedAt: c.verifiedAt ? c.verifiedAt.toISOString() : null,
    rejectedAt: c.rejectedAt ? c.rejectedAt.toISOString() : null,
    rejectionReason: c.rejectionReason ?? null,
    createdAt: c.createdAt.toISOString(),
  }));

  return <ContributionsClient initialRows={initialRows} />;
}

export default function DashboardContributionsPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-[#292824] sm:text-3xl">
        Cups shared & order book
      </h1>
      <p className="mt-1.5 text-sm text-[#68665E]">
        Match each pending reference against your eSewa statement, then confirm the cup or mark it as not received.
      </p>

      <Suspense
        fallback={
          <div className="mt-6 h-72 animate-pulse rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF]" />
        }
      >
        <ContributionsLoader />
      </Suspense>
    </div>
  );
}
