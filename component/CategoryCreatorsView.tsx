import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import CreatorsDirectoryClient, {
  type PublicCreatorItem,
} from "@/app/creators/CreatorsDirectoryClient";
import { CREATOR_CATEGORIES, type CreatorCategory } from "@/lib/constants";
import { connectToDatabase } from "@/lib/db";
import { CreatorProfile } from "@/models/CreatorProfile";
import { User } from "@/models/User";

async function CategoryCreatorsLoader({ category }: { category: CreatorCategory }) {
  await connection();
  let initialCreators: PublicCreatorItem[] = [];

  try {
    await connectToDatabase();
    const activeUsers = await User.find({ accountStatus: "active" }).distinct("_id");
    const docs = await CreatorProfile.find({
      isPublic: true,
      category,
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
    console.error(`[creators/${category}] Error:`, error);
  }

  return (
    <CreatorsDirectoryClient
      initialCreators={initialCreators}
      categories={CREATOR_CATEGORIES}
      initialCategory={category}
    />
  );
}

export default function CategoryCreatorsView({
  eyebrow,
  title,
  description,
  category,
}: {
  eyebrow: string;
  title: string;
  description: string;
  category: CreatorCategory;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#A67C5B]">
          {eyebrow}
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#29231F] sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#81766E] sm:text-base">
          {description}{" "}
          <Link href="/creators" className="text-[#563B2E] underline underline-offset-4">
            Browse all creators
          </Link>
          .
        </p>
      </div>

      <Suspense
        fallback={
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-xl border border-[#E9E3DC] bg-white"
              />
            ))}
          </div>
        }
      >
        <CategoryCreatorsLoader category={category} />
      </Suspense>
    </div>
  );
}
