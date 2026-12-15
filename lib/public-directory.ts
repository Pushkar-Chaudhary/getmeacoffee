import "server-only";
import { CreatorProfile } from "@/models/CreatorProfile";
import { Project } from "@/models/Project";
import { User } from "@/models/User";

export async function findActiveCreators(
  filter: Record<string, unknown>,
  limit = 48
) {
  return CreatorProfile.aggregate([
    { $match: filter },
    { $sort: { featured: -1, createdAt: -1, _id: -1 } },
    {
      $lookup: {
        from: User.collection.name,
        localField: "userId",
        foreignField: "_id",
        as: "account",
      },
    },
    { $unwind: "$account" },
    { $match: { "account.accountStatus": "active" } },
    {
      $project: {
        username: 1,
        displayName: 1,
        headline: 1,
        bio: 1,
        avatarUrl: 1,
        category: 1,
        availabilityStatus: 1,
        suggestedAmounts: 1,
        featured: 1,
      },
    },
    { $limit: limit },
  ]);
}

export async function findActiveProjects(
  filter: Record<string, unknown>,
  limit = 48
) {
  return Project.aggregate([
    { $match: filter },
    { $sort: { createdAt: -1, _id: -1 } },
    {
      $lookup: {
        from: User.collection.name,
        localField: "creatorUserId",
        foreignField: "_id",
        as: "account",
      },
    },
    { $unwind: "$account" },
    { $match: { "account.accountStatus": "active" } },
    {
      $project: {
        title: 1,
        slug: 1,
        summary: 1,
        coverImage: 1,
        category: 1,
        goalAmountNpr: 1,
        raisedAmountNpr: 1,
        deadline: 1,
        creatorId: 1,
      },
    },
    { $limit: limit },
  ]);
}
