import type { MetadataRoute } from "next";
import { connectToDatabase } from "@/lib/db";
import { getAppUrl } from "@/lib/env";
import { CreatorProfile } from "@/models/CreatorProfile";
import { Project } from "@/models/Project";
import { User } from "@/models/User";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getAppUrl();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/creators`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/creators/developers`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/creators/designers`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/creators/artists`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/creators/writers`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/projects`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/projects/open-source`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/privacy`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/terms`, changeFrequency: "monthly", priority: 0.3 },
  ];

  try {
    await connectToDatabase();
    const verifiedActiveUserIds = await User.find({
      accountStatus: "active",
      emailVerifiedAt: { $ne: null },
    }).distinct("_id");

    const [creators, projects] = await Promise.all([
      // Index only complete, public creator profiles belonging to active verified users
      CreatorProfile.find({
        isPublic: true,
        userId: { $in: verifiedActiveUserIds },
        bio: { $ne: "" },
      })
        .select("username updatedAt")
        .sort({ updatedAt: -1 })
        .limit(500)
        .lean(),
      Project.find({
        status: "published",
        creatorUserId: { $in: verifiedActiveUserIds },
      })
        .select("slug updatedAt")
        .sort({ updatedAt: -1 })
        .limit(500)
        .lean(),
    ]);

    const creatorEntries: MetadataRoute.Sitemap = creators.map((c) => ({
      url: `${baseUrl}/creator/${c.username}`,
      lastModified: c.updatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    const projectEntries: MetadataRoute.Sitemap = projects.map((p) => ({
      url: `${baseUrl}/projects/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    return [...staticRoutes, ...creatorEntries, ...projectEntries];
  } catch {
    return staticRoutes;
  }
}
