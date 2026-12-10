import { connection, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { PROJECT_CATEGORIES } from "@/lib/constants";
import { escapeRegex } from "@/lib/security";
import { CreatorProfile } from "@/models/CreatorProfile";
import { Project } from "@/models/Project";
import { User } from "@/models/User";

export async function GET(request: Request) {
  await connection();
  try {
    const url = new URL(request.url);
    const q = url.searchParams.get("q")?.trim().slice(0, 80) ?? "";
    const category = url.searchParams.get("category")?.trim() ?? "";

    await connectToDatabase();
    const activeUserIds = await User.find({ accountStatus: "active" }).distinct("_id");

    const filter: Record<string, unknown> = {
      status: "published",
      creatorUserId: { $in: activeUserIds },
    };

    if (
      category &&
      category !== "All" &&
      (PROJECT_CATEGORIES as readonly string[]).includes(category)
    ) {
      filter.category = category;
    }

    if (q) {
      const regex = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ title: regex }, { summary: regex }, { description: regex }];
    }

    const projects = await Project.find(filter)
      .select(
        "title slug summary coverImage category goalAmountNpr raisedAmountNpr deadline creatorId createdAt"
      )
      .sort({ createdAt: -1 })
      .limit(48)
      .lean();

    const creatorIds = Array.from(
      new Set(projects.map((p) => p.creatorId.toString()))
    );
    const creators = await CreatorProfile.find({ _id: { $in: creatorIds } })
      .select("username displayName avatarUrl")
      .lean();
    const creatorMap = new Map(creators.map((c) => [c._id.toString(), c]));

    const formatted = projects.map((p) => {
      const creator = creatorMap.get(p.creatorId.toString());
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
        creator: creator
          ? {
              username: creator.username,
              displayName: creator.displayName,
              avatarUrl: creator.avatarUrl,
            }
          : null,
      };
    });

    return NextResponse.json({ projects: formatted });
  } catch (error) {
    console.error("[api/projects GET] Error:", error);
    return NextResponse.json({ error: "Failed to load projects." }, { status: 500 });
  }
}
