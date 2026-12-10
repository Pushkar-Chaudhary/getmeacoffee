import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PROJECT_CATEGORIES } from "@/lib/constants";
import { connectToDatabase } from "@/lib/db";
import { CreatorProfile } from "@/models/CreatorProfile";
import { Project } from "@/models/Project";
import { User } from "@/models/User";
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
    const activeUsers = await User.find({ accountStatus: "active" }).distinct("_id");
    const docs = await Project.find({
      status: "published",
      category: "Open-Source",
      creatorUserId: { $in: activeUsers },
    })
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
        <p className="text-xs font-semibold uppercase tracking-widest text-[#A67C5B]">
          Open-Source Nepal
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#29231F] sm:text-4xl">
          Open-source projects in Nepal
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#81766E] sm:text-base">
          Help Nepali maintainers sustain open-source libraries, Nepali
          language tools, and community infrastructure.{" "}
          <Link href="/projects" className="text-[#563B2E] underline underline-offset-4">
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
                className="h-56 animate-pulse rounded-xl border border-[#E9E3DC] bg-white"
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
