import { Suspense } from "react";
import { requireAuthenticatedUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { CreatorProfile } from "@/models/CreatorProfile";
import { User } from "@/models/User";
import AccountSettingsClient, {
  type AccountSettingsInitial,
} from "./AccountSettingsClient";

async function AccountSettingsLoader() {
  const user = await requireAuthenticatedUser();
  await connectToDatabase();

  const [fullUser, profile] = await Promise.all([
    User.findById(user._id).select("+passwordHash").lean(),
    CreatorProfile.findOne({ userId: user._id }).select("username").lean(),
  ]);

  const initial: AccountSettingsInitial = {
    name: user.name,
    email: user.email,
    username: profile?.username ?? "",
    emailVerified: Boolean(user.emailVerifiedAt),
    hasPassword: Boolean(fullUser?.passwordHash),
    emailOnContribution: user.preferences?.emailOnContribution ?? true,
    marketingEmails: user.preferences?.marketingEmails ?? false,
  };

  return <AccountSettingsClient initial={initial} />;
}

export default function DashboardSettingsPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl font-semibold text-[#292824] sm:text-3xl">
        Account settings
      </h1>
      <p className="mt-1.5 text-sm text-[#68665E]">
        Manage your login credentials, handle, and notification preferences.
      </p>

      <Suspense
        fallback={
          <div className="mt-6 h-80 animate-pulse rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF]" />
        }
      >
        <AccountSettingsLoader />
      </Suspense>
    </div>
  );
}
