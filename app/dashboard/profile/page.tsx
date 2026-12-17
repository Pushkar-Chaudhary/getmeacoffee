import { Suspense } from "react";
import { requireAuthenticatedUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { getAppUrl } from "@/lib/env";
import { CREATOR_CATEGORIES, CreatorProfile } from "@/models/CreatorProfile";
import ProfileEditorClient, { type ProfileEditorData } from "./ProfileEditorClient";

async function ProfileLoader() {
  const user = await requireAuthenticatedUser();
  await connectToDatabase();

  const profile = await CreatorProfile.findOne({ userId: user._id }).lean();

  const initialProfile: ProfileEditorData = {
    username: profile?.username ?? `creator-${user._id.toString().slice(-6)}`,
    displayName: profile?.displayName ?? user.name,
    headline: profile?.headline ?? "",
    bio: profile?.bio ?? "",
    avatarUrl: profile?.avatarUrl ?? "/chiya-cup.svg",
    supportMessage:
      profile?.supportMessage ??
      "Thank you for sending me a little chiya and supporting my independent work.",
    category: profile?.category ?? "Other",
    availabilityStatus: profile?.availabilityStatus ?? "accepting",
    suggestedAmounts: profile?.suggestedAmounts ?? [100, 250, 500, 1000],
    socialLinks: {
      portfolio: profile?.socialLinks?.portfolio ?? "",
      website: profile?.socialLinks?.website ?? "",
      github: profile?.socialLinks?.github ?? "",
      x: profile?.socialLinks?.x ?? "",
      youtube: profile?.socialLinks?.youtube ?? "",
      instagram: profile?.socialLinks?.instagram ?? "",
      linkedin: profile?.socialLinks?.linkedin ?? "",
    },
    showTotalReceived: profile?.showTotalReceived ?? false,
    isPublic: profile?.isPublic ?? true,
  };

  return (
    <ProfileEditorClient
      initialProfile={initialProfile}
      categories={CREATOR_CATEGORIES}
      baseUrl={getAppUrl()}
      hasSavedProfile={Boolean(profile)}
    />
  );
}

export default function DashboardProfilePage() {
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-2xl font-semibold text-[#292824] sm:text-3xl">
        Your tea shop sign
      </h1>
      <p className="mt-1.5 text-sm text-[#68665E]">
        Set the name, story, and cup amounts visitors see when they stop by.
      </p>

      <Suspense
        fallback={
          <div className="mt-6 h-96 animate-pulse rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF]" />
        }
      >
        <ProfileLoader />
      </Suspense>
    </div>
  );
}
