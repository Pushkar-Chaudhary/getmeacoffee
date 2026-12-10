import { NextResponse } from "next/server";
import { getAuthenticatedUserOrNull } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { projectUpsertSchema } from "@/lib/validation";
import { CreatorProfile } from "@/models/CreatorProfile";
import { Project } from "@/models/Project";

export async function GET() {
  try {
    const user = await getAuthenticatedUserOrNull();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const projects = await Project.find({ creatorUserId: user._id })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ projects });
  } catch (error) {
    console.error("[dashboard/projects GET] Error:", error);
    return NextResponse.json({ error: "Failed to load projects." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUserOrNull();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!user.emailVerifiedAt) {
      return NextResponse.json(
        { error: "Please verify your email address before creating projects." },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = projectUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid project data." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const creator = await CreatorProfile.findOne({ userId: user._id })
      .select("_id")
      .lean();
    if (!creator) {
      return NextResponse.json(
        { error: "Complete your creator profile before creating a project." },
        { status: 400 }
      );
    }

    const conflict = await Project.exists({ slug: parsed.data.slug });
    if (conflict) {
      return NextResponse.json(
        { error: "A project with that slug already exists. Choose a different slug." },
        { status: 409 }
      );
    }

    let deadlineDate: Date | null = null;
    if (parsed.data.deadline) {
      const parsedDate = new Date(parsed.data.deadline);
      if (Number.isNaN(parsedDate.getTime())) {
        return NextResponse.json({ error: "Invalid deadline date." }, { status: 400 });
      }
      deadlineDate = parsedDate;
    }

    const project = await Project.create({
      creatorId: creator._id,
      creatorUserId: user._id,
      title: parsed.data.title,
      slug: parsed.data.slug,
      summary: parsed.data.summary,
      description: parsed.data.description,
      coverImage: parsed.data.coverImage || "/coffee-still.png",
      category: parsed.data.category,
      goalAmountNpr: parsed.data.goalAmountNpr,
      deadline: deadlineDate,
      status: parsed.data.status,
    });

    return NextResponse.json({ ok: true, project }, { status: 201 });
  } catch (error) {
    console.error("[dashboard/projects POST] Error:", error);
    return NextResponse.json({ error: "Failed to create project." }, { status: 500 });
  }
}
