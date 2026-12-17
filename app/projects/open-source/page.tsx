import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PROJECT_CATEGORIES } from "@/lib/constants";
import { connectToDatabase } from "@/lib/db";
import { findActiveProjects } from "@/lib/public-directory";
import { CreatorProfile } from "@/models/CreatorProfile";
import ProjectsDirectoryClient, {
  type PublicProjectItem,
} from "../ProjectsDirectoryClient";

export const metadata: Metadata = {
  title: "Fund Open-Source Projects in Nepal",
  description:
    "Discover and support open-source software and developer tools built in Nepal with direct NPR contributions.",
  alternates: { canonical: "/projects/open-source" },
};

async function OpenSourceLoader() {
  await connection();
  let initialProjects: PublicProjectItem[] = [];

  try {
    await connectToDatabase();
    const docs = await findActiveProjects({
      status: "published",
      category: "Open-Source",
    });

    const creatorIds = Array.from(new Set(docs.map((p) => p.creatorId.toString())));
    const creators = await CreatorProfile.find({ _id: { $in: creatorIds } })
      .select("username displayName avatarUrl")
      .lean();
    const creatorMap = new Map(creators.map((c) => [c._id.toString(), c]));

    initialProjects = docs.map((p) => {
      const c = creatorMap.get(p.creatorId.toString());
      return {
        _id: p._id.toString(),
        title: p.title,
        slug: p.slug,
        summary: p.summary,
        coverImage: p.coverImage,
        category: p.category,
        goalAmountNpr: p.goalAmountNpr,
        raisedAmountNpr: p.raisedAmountNpr,
        deadline: p.deadline ? p.deadline.toISOString() : null,
        creator: c
          ? {
              username: c.username,
              displayName: c.displayName,
              avatarUrl: c.avatarUrl,
            }
          : null,
      };
    });
  } catch (error) {
    console.error("[projects/open-source] Error:", error);
  }

  return (
    <ProjectsDirectoryClient
      initialProjects={initialProjects}
      categories={PROJECT_CATEGORIES}
      initialCategory="Open-Source"
    />
  );
}

export default function OpenSourceProjectsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#A54A35]">
          Open-Source Nepal
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#292824] sm:text-4xl">
          Open-source projects in Nepal
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#68665E] sm:text-base">
          Help Nepali maintainers sustain open-source libraries, Nepali
          language tools, and community infrastructure.{" "}
          <Link href="/projects" className="text-[#292824] underline underline-offset-4">
            View all project categories
          </Link>
          .
        </p>
      </div>

      <Suspense
        fallback={
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-56 animate-pulse rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF]"
              />
            ))}
          </div>
        }
      >
        <OpenSourceLoader />
      </Suspense>
    </div>
  );
}
