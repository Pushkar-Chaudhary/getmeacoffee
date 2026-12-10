import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { connectToDatabase } from "@/lib/db";
import { CREATOR_CATEGORIES, CreatorProfile } from "@/models/CreatorProfile";
import { User } from "@/models/User";
import CreatorsDirectoryClient, {
  type PublicCreatorItem,
} from "./CreatorsDirectoryClient";

export const metadata: Metadata = {
  title: "Explore Creators",
  description:
    "Discover independent developers, writers, educators, and designers across Nepal.",
};

async function CreatorsListLoader() {
  await connection();
  let initialCreators: PublicCreatorItem[] = [];

  try {
    await connectToDatabase();
    const activeUsers = await User.find({ accountStatus: "active" }).distinct("_id");
    const docs = await CreatorProfile.find({
      isPublic: true,
      userId: { $in: activeUsers },
    })
      .select(
        "username displayName headline bio avatarUrl category availabilityStatus suggestedAmounts"
      )
      .sort({ featured: -1, createdAt: -1 })
      .limit(48)
      .lean();

    initialCreators = docs.map((d) => ({
      username: d.username,
      displayName: d.displayName,
      headline: d.headline,
      bio: d.bio,
      avatarUrl: d.avatarUrl,
      category: d.category,
      availabilityStatus: d.availabilityStatus,
      suggestedAmounts: d.suggestedAmounts,
    }));
  } catch (error) {
    console.error("[creators page] Database unavailable:", error);
  }

  return (
    <CreatorsDirectoryClient
      initialCreators={initialCreators}
      categories={CREATOR_CATEGORIES}
    />
  );
}

export default function CreatorsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#A87958]">
          Creator Directory
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#29231F] sm:text-4xl">
          Independent creators in Nepal
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#81766E] sm:text-base">
          Browse real creator pages registered on the platform and support the
          people whose work helps you learn, build, or stay inspired.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-xl border border-[#EAE4DC] bg-white"
              />
            ))}
          </div>
        }
      >
        <CreatorsListLoader />
      </Suspense>
    </div>
  );
}
