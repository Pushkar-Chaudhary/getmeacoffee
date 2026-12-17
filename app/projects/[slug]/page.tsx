import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import EsewaDonationBox from "@/app/creator/[username]/EsewaDonationBox";
import { getOptionalSession } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { getAppUrl } from "@/lib/env";
import { formatDateNp, formatNpr } from "@/lib/format";
import { Contribution } from "@/models/Contribution";
import { CreatorProfile, isCreatorEsewaReady } from "@/models/CreatorProfile";
import { getPlatformSettings } from "@/models/PlatformSettings";
import { Project } from "@/models/Project";
import { User } from "@/models/User";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cleanSlug = slug.trim().toLowerCase();

  let title = "Project — GetMeChiya";
  let description = "Support this independent project directly through eSewa on GetMeChiya.";

  try {
    await connectToDatabase();
    const project = await Project.findOne({ slug: cleanSlug, status: "published" })
      .select("title summary description")
      .lean();
    if (project) {
      title = `${project.title} — Support on GetMeChiya`;
      description = project.summary || project.description.slice(0, 155);
    }
  } catch {
    // Fallback
  }

  const canonical = `${getAppUrl()}/projects/${cleanSlug}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

async function loadProjectPageData(cleanSlug: string) {
  await connectToDatabase();

  const project = await Project.findOne({
    slug: cleanSlug,
    status: "published",
  }).lean();

  if (!project) {
    return null;
  }

  const [creator, creatorUser, verifiedSupporters, settings, session] =
    await Promise.all([
      CreatorProfile.findById(project.creatorId).lean(),
      User.findById(project.creatorUserId).select("accountStatus").lean(),
      Contribution.find({
        projectId: project._id,
        status: "VERIFIED",
      })
        .select("supporterName amount message isAnonymous createdAt")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      getPlatformSettings(),
      getOptionalSession(),
    ]);

  if (!creator || !creator.isPublic || !creatorUser || creatorUser.accountStatus === "disabled") {
    return null;
  }

  const isExpired = Boolean(
    project.deadline && new Date(project.deadline).getTime() < Date.now()
  );

  return {
    project,
    creator,
    verifiedSupporters,
    settings,
    session,
    isExpired,
  };
}

async function ProjectDetailContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await paramsPromise;
  const cleanSlug = slug.trim().toLowerCase();
  const loaded = await loadProjectPageData(cleanSlug);
  if (!loaded) {
    notFound();
  }

  const { project, creator, verifiedSupporters, settings, session, isExpired } =
    loaded;

  const pct = Math.min(
    100,
    Math.round((project.raisedAmountNpr / Math.max(1, project.goalAmountNpr)) * 100)
  );
  const esewaReady = isCreatorEsewaReady(creator);
  const qrImageUrl = creator.esewaConfig?.qrImageKey
    ? `/api/files/qr/${creator.esewaConfig.qrImageKey}`
    : null;

  const baseUrl = getAppUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.summary || project.description.slice(0, 200),
    url: `${baseUrl}/projects/${project.slug}`,
    author: {
      "@type": "Person",
      name: creator.displayName,
      url: `${baseUrl}/creator/${creator.username}`,
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded border border-[#EAE6DE] bg-[#FBF9F5] px-2.5 py-0.5 text-xs font-medium text-[#292824]">
                {project.category}
              </span>
              {project.deadline && (
                <span className="text-xs text-[#68665E]">
                  Deadline: {formatDateNp(project.deadline)}
                </span>
              )}
            </div>

            <h1 className="font-display mt-4 text-3xl font-semibold text-[#292824]">
              {project.title}
            </h1>

            {project.summary && (
              <p className="mt-2 text-base text-[#68665E]">{project.summary}</p>
            )}

            <div className="mt-5 flex items-center gap-3">
              <Image
                src={creator.avatarUrl || "/chiya-cup.svg"}
                alt={`${creator.displayName} avatar`}
                width={40}
                height={40}
                unoptimized
                className="h-10 w-10 rounded-full border border-[#EAE6DE] object-cover"
              />
              <div className="text-sm">
                <p className="font-medium text-[#292824]">
                  Created by{" "}
                  <Link
                    href={`/creator/${creator.username}`}
                    className="text-[#292824] underline underline-offset-4"
                  >
                    {creator.displayName}
                  </Link>
                </p>
                <p className="text-xs text-[#68665E]">@{creator.username}</p>
              </div>
            </div>

            <div className="mt-6 rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] p-4">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-display text-2xl font-semibold text-[#292824]">
                  {formatNpr(project.raisedAmountNpr)}
                </p>
                <p className="text-xs text-[#68665E]">
                  Goal: {formatNpr(project.goalAmountNpr)} ({pct}%)
                </p>
              </div>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#EAE6DE]">
                <div
                  className="h-full rounded-full bg-[#292824]"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-2.5 text-xs text-[#68665E]">
                Only cups confirmed by the creator count toward this project.
              </p>
            </div>

            <div className="mt-6 border-t border-[#EAE6DE] pt-5">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#68665E]">
                Project story
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#292824]/90 sm:text-base">
                {project.description}
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6 sm:p-7">
            <h2 className="font-display text-lg font-semibold text-[#292824]">
              Project updates
            </h2>
            {!project.updates || project.updates.length === 0 ? (
              <p className="mt-3 text-sm text-[#68665E]">
                No milestone updates posted yet.
              </p>
            ) : (
              <ul className="mt-4 space-y-4">
                {project.updates.map((u, idx) => (
                  <li
                    key={u._id?.toString() ?? String(idx)}
                    className="rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] p-4"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#292824]">
                        {u.title}
                      </h3>
                      <span className="text-xs text-[#68665E]">
                        {formatDateNp(u.createdAt)}
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm text-[#292824]/90">
                      {u.body}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6 sm:p-7">
            <h2 className="font-display text-lg font-semibold text-[#292824]">
              Chiya friends who backed this project
            </h2>
            {verifiedSupporters.length === 0 ? (
              <p className="mt-3 text-sm text-[#68665E]">
                Be the first to support this project.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#EAE6DE]">
                {verifiedSupporters.map((s) => (
                  <li key={s._id.toString()} className="py-3.5 first:pt-1 last:pb-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-[#292824]">
                        {s.isAnonymous ? "A quiet chiya friend" : s.supporterName}
                      </span>
                      <span className="font-semibold text-[#292824]">
                        {formatNpr(s.amount)}
                      </span>
                    </div>
                    {s.message && (
                      <p className="mt-1 text-xs text-[#68665E]">{s.message}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="lg:sticky lg:top-24">
          {isExpired ? (
            <div className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6 text-sm text-[#68665E]">
              This project&apos;s funding deadline has passed. You can still
              support{" "}
              <Link
                href={`/creator/${creator.username}`}
                className="font-medium text-[#292824] underline"
              >
                {creator.displayName} directly
              </Link>
              .
            </div>
          ) : (
            <EsewaDonationBox
              creatorUsername={creator.username}
              creatorDisplayName={creator.displayName}
              projectSlug={project.slug}
              projectTitle={project.title}
              availabilityStatus={creator.availabilityStatus}
              suggestedAmounts={creator.suggestedAmounts}
              esewaReady={esewaReady}
              qrImageUrl={qrImageUrl}
              esewaPhone={creator.esewaConfig?.esewaPhone ?? ""}
              accountHolderName={creator.esewaConfig?.accountHolderName ?? ""}
              minContributionNpr={settings.minContributionNpr}
              maxContributionNpr={settings.maxContributionNpr}
              defaultSupporterName={session?.user?.name ?? ""}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="h-96 animate-pulse rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF]" />
            <div className="h-96 animate-pulse rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF]" />
          </div>
        </div>
      }
    >
      <ProjectDetailContent paramsPromise={params} />
    </Suspense>
  );
}
