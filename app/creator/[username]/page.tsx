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
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Left: Creator profile, projects, verified supporter wall */}
        <div className="space-y-6">
          <section className="rounded-xl border border-[#E9E3DC] bg-white p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <Image
                src={creator.avatarUrl || "/coffee-still.png"}
                alt={`${creator.displayName} profile picture`}
                width={80}
                height={80}
                unoptimized
                className="h-20 w-20 shrink-0 rounded-full border border-[#E9E3DC] bg-[#FAF8F4] object-cover"
              />
              <div className="min-w-0">
                <h1 className="font-display text-2xl font-semibold text-[#29231F] sm:text-3xl">
                  {creator.displayName}
                </h1>
                <p className="mt-1 text-sm text-[#81766E]">
                  @{creator.username} · {creator.category}
                </p>
                {creator.headline && (
                  <p className="mt-2 text-sm font-medium text-[#563B2E]">
                    {creator.headline}
                  </p>
                )}
                {creator.showTotalReceived && (
                  <p className="mt-2 text-xs font-medium text-[#81766E]">
                    Verified support received:{" "}
                    <strong className="text-[#29231F]">
                      {formatNpr(totalVerified)}
                    </strong>{" "}
                    ({totalCount} verified{" "}
                    {totalCount === 1 ? "donation" : "donations"})
                  </p>
                )}
              </div>
            </div>

            {creator.bio && (
              <div className="mt-6 border-t border-[#E9E3DC] pt-5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#81766E]">
                  About
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#29231F]/90 sm:text-base">
                  {creator.bio}
                </p>
              </div>
            )}

            {creator.supportMessage && (
              <div className="mt-5 rounded-lg border border-[#E9E3DC] bg-[#FAF8F4] px-4 py-3 text-sm text-[#563B2E]">
                {creator.supportMessage}
              </div>
            )}

            {socialEntries.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[#E9E3DC] pt-5">
                {socialEntries.map((item) => (
                  <a
                    key={item.label}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9E3DC] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-[#29231F] transition-colors hover:border-[#A67C5B]"
                  >
                    <span>{item.label}</span>
                    <ExternalLink className="h-3 w-3 text-[#81766E]" />
                  </a>
                ))}
              </div>
            )}
          </section>

          {publishedProjects.length > 0 && (
            <section className="rounded-xl border border-[#E9E3DC] bg-white p-6 sm:p-7">
              <h2 className="font-display text-lg font-semibold text-[#29231F]">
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
                      className="block rounded-lg border border-[#E9E3DC] bg-[#FAF8F4] p-4 transition-colors hover:border-[#A67C5B]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-base font-semibold text-[#29231F]">
                          {proj.title}
                        </h3>
                        <span className="shrink-0 rounded border border-[#E9E3DC] bg-white px-2 py-0.5 text-[11px] text-[#563B2E]">
                          {proj.category}
                        </span>
                      </div>
                      {proj.summary && (
                        <p className="mt-1 text-xs text-[#81766E]">{proj.summary}</p>
                      )}
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#E9E3DC]">
                        <div
                          className="h-full rounded-full bg-[#563B2E]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-2 text-xs text-[#81766E]">
                        <strong className="text-[#29231F]">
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

          {/* Verified Supporters */}
          <section className="rounded-xl border border-[#E9E3DC] bg-white p-6 sm:p-7">
            <h2 className="font-display text-lg font-semibold text-[#29231F]">
              Verified supporters
            </h2>
            {verifiedDonations.length === 0 ? (
              <p className="mt-3 text-sm text-[#81766E]">
                Be the first person to support {creator.displayName}.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#E9E3DC]">
                {verifiedDonations.map((item) => (
                  <li key={item._id.toString()} className="py-4 first:pt-1 last:pb-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-sm font-semibold text-[#29231F]">
                        {item.isAnonymous
                          ? "Anonymous Supporter"
                          : item.supporterName}
                        <span className="ml-2 font-normal text-[#81766E]">
                          sent {formatNpr(item.amount)}
                        </span>
                      </p>
                      <span className="shrink-0 text-xs text-[#81766E]">
                        {formatDateNp(item.createdAt)}
                      </span>
                    </div>
                    {item.message && (
                      <p className="mt-1.5 rounded-lg bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#29231F]/90">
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
              className="inline-flex items-center gap-1.5 text-xs text-[#81766E] hover:text-[#29231F]"
            >
              <Flag className="h-3.5 w-3.5" />
              <span>Report this page</span>
            </Link>
          </div>
        </div>

        {/* Right: Direct eSewa QR Donation */}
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
            <div className="h-80 animate-pulse rounded-xl border border-[#E9E3DC] bg-white" />
            <div className="h-96 animate-pulse rounded-xl border border-[#E9E3DC] bg-white" />
          </div>
        </div>
      }
    >
      <CreatorProfileContent paramsPromise={params} />
    </Suspense>
  );
}
