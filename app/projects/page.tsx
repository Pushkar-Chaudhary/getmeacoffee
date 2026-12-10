import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PROJECT_CATEGORIES } from "@/lib/constants";
import { connectToDatabase } from "@/lib/db";
import { CreatorProfile } from "@/models/CreatorProfile";
import { Project } from "@/models/Project";
import { User } from "@/models/User";
import ProjectsDirectoryClient, {
  type PublicProjectItem,
} from "./ProjectsDirectoryClient";

export const metadata: Metadata = {
  title: "Projects — Fund Nepali Creators & Open-Source Work",
  description:
    "Support goal-based creative, educational, and open-source projects built by independent creators in Nepal.",
  alternates: { canonical: "/projects" },
};

async function ProjectsLoader({ categoryFilter }: { categoryFilter?: string }) {
  await connection();
  let initialProjects: PublicProjectItem[] = [];

  try {
    await connectToDatabase();
    const activeUsers = await User.find({ accountStatus: "active" }).distinct("_id");
    const filter: Record<string, unknown> = {
      status: "published",
      creatorUserId: { $in: activeUsers },
    };
    if (categoryFilter) {
      filter.category = categoryFilter;
    }

    const docs = await Project.find(filter)
      .select(
        "title slug summary coverImage category goalAmountNpr raisedAmountNpr deadline creatorId"
      )
      .sort({ createdAt: -1 })
      .limit(48)
      .lean();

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
    console.error("[projects page] Error:", error);
  }

  return (
    <ProjectsDirectoryClient
      initialProjects={initialProjects}
      categories={PROJECT_CATEGORIES}
      initialCategory={categoryFilter ?? "All"}
    />
  );
}

export default function ProjectsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#A67C5B]">
          Project Funding
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#29231F] sm:text-4xl">
          Projects seeking support in Nepal
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#81766E] sm:text-base">
          Goal-based campaigns for open-source software, Nepali writing,
          community tools, and creative releases. Contributions are voluntary
          support, not investments.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-56 animate-pulse rounded-xl border border-[#E9E3DC] bg-white"
              />
            ))}
          </div>
        }
      >
        <ProjectsLoader />
      </Suspense>
    </div>
  );
}
