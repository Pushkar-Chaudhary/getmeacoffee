import { Suspense } from "react";
import { requireAuthenticatedUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { Project } from "@/models/Project";
import ProjectsManagerClient, {
  type DashboardProjectRow,
} from "./ProjectsManagerClient";

async function ProjectsManagerLoader() {
  const user = await requireAuthenticatedUser();
  await connectToDatabase();

  const docs = await Project.find({ creatorUserId: user._id })
    .sort({ createdAt: -1 })
    .lean();

  const initialProjects: DashboardProjectRow[] = docs.map((p) => ({
    _id: p._id.toString(),
    title: p.title,
    slug: p.slug,
    summary: p.summary,
    description: p.description,
    coverImage: p.coverImage,
    category: p.category,
    goalAmountNpr: p.goalAmountNpr,
    raisedAmountNpr: p.raisedAmountNpr,
    deadline: p.deadline ? p.deadline.toISOString() : null,
    status: p.status,
    updatesCount: p.updates?.length ?? 0,
    createdAt: p.createdAt.toISOString(),
  }));

  return (
    <ProjectsManagerClient
      initialProjects={initialProjects}
      emailVerified={Boolean(user.emailVerifiedAt)}
    />
  );
}

export default function DashboardProjectsPage() {
  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-2xl font-semibold text-[#29231F] sm:text-3xl">
        Projects & goals
      </h1>
      <p className="mt-1.5 text-sm text-[#81766E]">
        Create goal-based campaigns for open-source releases, art series, or
        writing projects.
      </p>

      <Suspense
        fallback={
          <div className="mt-6 h-80 animate-pulse rounded-xl border border-[#E9E3DC] bg-white" />
        }
      >
        <ProjectsManagerLoader />
      </Suspense>
    </div>
  );
}
