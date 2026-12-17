import { ExternalLink, Flag } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { getOptionalSession } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { getAppUrl } from "@/lib/env";
import {
  formatDateNp,
  formatNpr,
  isValidUsernameFormat,
  normalizeUsername,
} from "@/lib/format";
import { Contribution } from "@/models/Contribution";
import { CreatorProfile, isCreatorEsewaReady } from "@/models/CreatorProfile";
import { getPlatformSettings } from "@/models/PlatformSettings";
import { Project } from "@/models/Project";
import { User } from "@/models/User";
import EsewaDonationBox from "./EsewaDonationBox";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const clean = normalizeUsername(username);
  if (!isValidUsernameFormat(clean)) {
    return { title: "Creator not found", robots: { index: false, follow: false } };
  }

  let creatorName = `@${clean}`;
  let description = `Discover @${clean}'s work and support their creative journey through GetMeChiya.`;

  try {
    await connectToDatabase();
    const creator = await CreatorProfile.findOne({ username: clean, isPublic: true })
      .select("displayName headline bio")
      .lean();
    if (creator) {
      creatorName = creator.displayName;
      description = `Discover ${creator.displayName}'s work and support their creative journey through GetMeChiya.`;
    }
  } catch {
    // Fallback metadata
  }

  const baseUrl = getAppUrl();
  const canonical = `${baseUrl}/creator/${clean}`;
  const title = `Support ${creatorName} on GetMeChiya`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "profile",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

async function CreatorProfileContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ username: string }>;
}) {
  await connection();
  const { username } = await paramsPromise;
  const cleanUsername = normalizeUsername(username);
  if (!isValidUsernameFormat(cleanUsername)) {
    notFound();
  }

  await connectToDatabase();
  const creator = await CreatorProfile.findOne({
    username: cleanUsername,
    isPublic: true,
  }).lean();

  if (!creator) {
    notFound();
  }

  const creatorUser = await User.findById(creator.userId)
    .select("accountStatus")
    .lean();
  if (!creatorUser || creatorUser.accountStatus === "disabled") {
    notFound();
  }

  const [verifiedDonations, publishedProjects, verifiedAgg, settings, session] =
    await Promise.all([
      Contribution.find({
        creatorId: creator._id,
        status: "VERIFIED",
      })
        .select("supporterName amount message isAnonymous createdAt")
        .sort({ createdAt: -1 })
        .limit(12)
        .lean(),
      Project.find({
        creatorId: creator._id,
        status: "published",
      })
        .select("title slug summary category goalAmountNpr raisedAmountNpr")
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      Contribution.aggregate<{ total: number; count: number }>([
        { $match: { creatorId: creator._id, status: "VERIFIED" } },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
      ]),
      getPlatformSettings(),
      getOptionalSession(),
    ]);

  const socialEntries = [
    { label: "Portfolio", url: creator.socialLinks?.portfolio },
    { label: "Website", url: creator.socialLinks?.website },
    { label: "GitHub", url: creator.socialLinks?.github },
    { label: "LinkedIn", url: creator.socialLinks?.linkedin },
    { label: "X / Twitter", url: creator.socialLinks?.x },
    { label: "YouTube", url: creator.socialLinks?.youtube },
    { label: "Instagram", url: creator.socialLinks?.instagram },
  ].filter((item) => Boolean(item.url && item.url.trim().length > 0));

  const esewaReady = isCreatorEsewaReady(creator);
  const qrImageUrl = creator.esewaConfig?.qrImageKey
    ? `/api/files/qr/${creator.esewaConfig.qrImageKey}`
    : null;

  const totalVerified = verifiedAgg[0]?.total ?? 0;
  const totalCount = verifiedAgg[0]?.count ?? 0;

  const baseUrl = getAppUrl();
  const profileUrl = `${baseUrl}/creator/${creator.username}`;

  // Public structured data ONLY (never includes private email, phone, or screenshots)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: profileUrl,
    mainEntity: {
      "@type": "Person",
      name: creator.displayName,
      alternateName: `@${creator.username}`,
      description: creator.headline || creator.bio || undefined,
      url: profileUrl,
      sameAs: socialEntries.map((s) => s.url).filter(Boolean),
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mb-7 flex flex-wrap items-end justify-between gap-3 border-b border-[#EAE6DE] pb-4">
        <div>
          <p className="handwritten text-sm text-[#A54A35]">A seat at the local chiya pasal</p>
          <p className="mt-1 text-xs text-[#68665E]">Pull up a chair. Stay for a story.</p>
        </div>
        <p className="text-xs font-medium uppercase tracking-[.14em] text-[#657451]">
          {creator.availabilityStatus === "paused" ? "Kettle resting" : "Kettle on"}
        </p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Left: Creator profile, projects, verified supporter wall */}
        <div className="space-y-6">
          <section className="border-y border-[#EAE6DE] bg-[#FFFFFF] p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <Image
                src={creator.avatarUrl || "/chiya-cup.svg"}
                alt={`${creator.displayName} profile picture`}
                width={80}
                height={80}
                unoptimized
                className="h-20 w-20 shrink-0 rounded-full border border-[#EAE6DE] bg-[#FBF9F5] object-cover"
              />
              <div className="min-w-0">
                <h1 className="font-display text-2xl font-semibold text-[#292824] sm:text-3xl">
                  {creator.displayName}
                </h1>
                <p className="mt-1 text-sm text-[#68665E]">
                  @{creator.username} · {creator.category}
                </p>
                {creator.headline && (
                  <p className="mt-2 text-sm font-medium text-[#292824]">
                    {creator.headline}
                  </p>
                )}
                {creator.showTotalReceived && (
                  <p className="mt-2 text-xs font-medium text-[#68665E]">
                    Cups shared with this shop:{" "}
                    <strong className="text-[#292824]">
                      {formatNpr(totalVerified)}
                    </strong>{" "}
                    ({totalCount} confirmed{" "}
                    {totalCount === 1 ? "cup" : "cups"})
                  </p>
                )}
              </div>
            </div>

            {creator.bio && (
              <div className="mt-6 border-t border-[#EAE6DE] pt-5">
                <h2 className="handwritten text-base text-[#A54A35]">
                  A little about me
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#292824]/90 sm:text-base">
                  {creator.bio}
                </p>
              </div>
            )}

            {creator.supportMessage && (
              <div className="handwritten mt-5 border-l-2 border-[#A54A35] bg-[#FBF9F5] px-4 py-3 text-base text-[#292824]">
                {creator.supportMessage}
              </div>
            )}

            {socialEntries.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[#EAE6DE] pt-5">
                {socialEntries.map((item) => (
                  <a
                    key={item.label}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3 py-1.5 text-xs font-medium text-[#292824] transition-colors hover:border-[#A54A35]"
                  >
                    <span>{item.label}</span>
                    <ExternalLink className="h-3 w-3 text-[#68665E]" />
                  </a>
                ))}
              </div>
            )}
          </section>

          {publishedProjects.length > 0 && (
            <section className="border-b border-[#EAE6DE] bg-[#FFFFFF] p-6 sm:p-7">
              <h2 className="font-display text-lg font-semibold text-[#292824]">
                Projects &amp; work
              </h2>
              <div className="mt-4 space-y-3">
                {publishedProjects.map((proj) => {
                  const pct = Math.min(
                    100,
                    Math.round(
                      (proj.raisedAmountNpr / Math.max(1, proj.goalAmountNpr)) * 100
                    )
                  );
                  return (
                    <Link
                      key={proj._id.toString()}
                      href={`/projects/${proj.slug}`}
                      className="block border-t border-[#EAE6DE] bg-[#FFFFFF] py-4 transition-colors hover:bg-[#FBF9F5]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-base font-semibold text-[#292824]">
                          {proj.title}
                        </h3>
                        <span className="shrink-0 rounded border border-[#EAE6DE] bg-[#FFFFFF] px-2 py-0.5 text-[11px] text-[#292824]">
                          {proj.category}
                        </span>
                      </div>
                      {proj.summary && (
                        <p className="mt-1 text-xs text-[#68665E]">{proj.summary}</p>
                      )}
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#EAE6DE]">
                        <div
                          className="h-full rounded-full bg-[#292824]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-2 text-xs text-[#68665E]">
                        <strong className="text-[#292824]">
                          {formatNpr(proj.raisedAmountNpr)}
                        </strong>{" "}
                        verified of {formatNpr(proj.goalAmountNpr)}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Confirmed Chiya Friends */}
          <section className="border-y border-[#EAE6DE] bg-[#FFFFFF] p-6 sm:p-7">
            <h2 className="font-display text-2xl font-medium text-[#292824]">
              Chiya friends
            </h2>
            {verifiedDonations.length === 0 ? (
              <p className="mt-3 text-sm text-[#68665E]">
                Be the first to share a cup with {creator.displayName}.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#EAE6DE]">
                {verifiedDonations.map((item) => (
                  <li key={item._id.toString()} className="py-4 first:pt-1 last:pb-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-sm font-semibold text-[#292824]">
                        {item.isAnonymous
                          ? "A quiet chiya friend"
                          : item.supporterName}
                        <span className="ml-2 font-normal text-[#68665E]">
                          shared {formatNpr(item.amount)}
                        </span>
                      </p>
                      <span className="shrink-0 text-xs text-[#68665E]">
                        {formatDateNp(item.createdAt)}
                      </span>
                    </div>
                    {item.message && (
                      <p className="mt-1.5 rounded-lg bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#292824]/90">
                        {item.message}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="flex justify-end">
            <Link
              href="/report"
              className="inline-flex items-center gap-1.5 text-xs text-[#68665E] hover:text-[#292824]"
            >
              <Flag className="h-3.5 w-3.5" />
              <span>Report this page</span>
            </Link>
          </div>
        </div>

        {/* Right: Direct eSewa QR and chai order slip */}
        <div className="lg:sticky lg:top-24">
          <EsewaDonationBox
            creatorUsername={creator.username}
            creatorDisplayName={creator.displayName}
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
        </div>
      </div>
    </div>
  );
}

export default function PublicCreatorProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="h-80 animate-pulse rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF]" />
            <div className="h-96 animate-pulse rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF]" />
          </div>
        </div>
      }
    >
      <CreatorProfileContent paramsPromise={params} />
    </Suspense>
  );
}
