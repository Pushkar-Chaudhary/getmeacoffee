import { NextResponse } from "next/server";
import { getAuthenticatedUserOrNull } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { projectUpdateNoteSchema, projectUpsertSchema } from "@/lib/validation";
import { Project } from "@/models/Project";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUserOrNull();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    await connectToDatabase();

    const existing = await Project.findOne({ _id: id, creatorUserId: user._id });
    if (!existing) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    // Quick status transition (publish / unpublish / archive)
    if (
      body &&
      typeof body === "object" &&
      "statusOnly" in body &&
      ["draft", "published", "archived"].includes(String(body.statusOnly))
    ) {
      const nextStatus = String(body.statusOnly) as "draft" | "published" | "archived";
      if (nextStatus === "published" && !user.emailVerifiedAt) {
        return NextResponse.json(
          { error: "Verify your email before publishing a project." },
          { status: 403 }
        );
      }
      existing.status = nextStatus;
      await existing.save();
      return NextResponse.json({ ok: true, project: existing });
    }

    // Post a project progress update
    if (body && typeof body === "object" && "newUpdate" in body) {
      const parsedNote = projectUpdateNoteSchema.safeParse(body.newUpdate);
      if (!parsedNote.success) {
        return NextResponse.json(
          { error: parsedNote.error.issues[0]?.message ?? "Invalid update note." },
          { status: 400 }
        );
      }
      existing.updates.unshift({
        title: parsedNote.data.title,
        body: parsedNote.data.body,
        createdAt: new Date(),
      });
      await existing.save();
      return NextResponse.json({ ok: true, project: existing });
    }

    const parsed = projectUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid project data." },
        { status: 400 }
      );
    }

    if (parsed.data.status === "published" && !user.emailVerifiedAt) {
      return NextResponse.json(
        { error: "Verify your email before publishing a project." },
        { status: 403 }
      );
    }

    const slugConflict = await Project.exists({
      slug: parsed.data.slug,
      _id: { $ne: existing._id },
    });
    if (slugConflict) {
      return NextResponse.json(
        { error: "That project slug is already in use." },
        { status: 409 }
      );
    }

    existing.title = parsed.data.title;
    existing.slug = parsed.data.slug;
    existing.summary = parsed.data.summary;
    existing.description = parsed.data.description;
    existing.coverImage = parsed.data.coverImage || "/coffee-still.png";
    existing.category = parsed.data.category;
    existing.goalAmountNpr = parsed.data.goalAmountNpr;
    existing.deadline = parsed.data.deadline ? new Date(parsed.data.deadline) : null;
    existing.status = parsed.data.status;
    await existing.save();

    return NextResponse.json({ ok: true, project: existing });
  } catch (error) {
    console.error("[dashboard/projects/[id] PATCH] Error:", error);
    return NextResponse.json({ error: "Failed to update project." }, { status: 500 });
  }
}
