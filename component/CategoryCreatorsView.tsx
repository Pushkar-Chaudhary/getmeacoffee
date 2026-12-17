import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import CreatorsDirectoryClient, {
  type PublicCreatorItem,
} from "@/app/creators/CreatorsDirectoryClient";
import { CREATOR_CATEGORIES, type CreatorCategory } from "@/lib/constants";
import { connectToDatabase } from "@/lib/db";
import { findActiveCreators } from "@/lib/public-directory";

async function CategoryCreatorsLoader({ category }: { category: CreatorCategory }) {
  await connection();
  let initialCreators: PublicCreatorItem[] = [];

  try {
    await connectToDatabase();
    const docs = await findActiveCreators({
      isPublic: true,
      category,
    });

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
        <p className="text-xs font-semibold uppercase tracking-widest text-[#A54A35]">
          {eyebrow}
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#292824] sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#68665E] sm:text-base">
          {description}{" "}
          <Link href="/creators" className="text-[#292824] underline underline-offset-4">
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
                className="h-44 animate-pulse rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF]"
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
