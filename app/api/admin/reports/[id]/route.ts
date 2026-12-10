import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUserOrNull } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { AbuseReport } from "@/models/AbuseReport";

const reportUpdateSchema = z.object({
  status: z.enum(["open", "reviewing", "resolved", "dismissed"]),
  resolutionNote: z.string().trim().max(500).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedUserOrNull();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (admin.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = reportUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid report update." }, { status: 400 });
    }

    await connectToDatabase();
    const updated = await AbuseReport.findByIdAndUpdate(
      id,
      {
        $set: {
          status: parsed.data.status,
          resolutionNote: parsed.data.resolutionNote ?? null,
          reviewedBy: admin._id,
        },
      },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Report not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, report: updated });
  } catch (error) {
    console.error("[admin/reports PATCH] Error:", error);
    return NextResponse.json({ error: "Failed to update report." }, { status: 500 });
  }
}
