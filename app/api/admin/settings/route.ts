import { NextResponse } from "next/server";
import { getAuthenticatedUserOrNull } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { platformSettingsUpdateSchema } from "@/lib/validation";
import { PlatformSettings } from "@/models/PlatformSettings";

export async function PATCH(request: Request) {
  try {
    const admin = await getAuthenticatedUserOrNull();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (admin.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    const parsed = platformSettingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid platform settings." },
        { status: 400 }
      );
    }

    if (parsed.data.minContributionNpr >= parsed.data.maxContributionNpr) {
      return NextResponse.json(
        { error: "Minimum contribution must be less than maximum contribution." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const updated = await PlatformSettings.findOneAndUpdate(
      { key: "global" },
      {
        $set: {
          ...parsed.data,
          updatedBy: admin._id,
        },
      },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    return NextResponse.json({ ok: true, settings: updated });
  } catch (error) {
    console.error("[admin/settings PATCH] Error:", error);
    return NextResponse.json({ error: "Failed to update platform settings." }, { status: 500 });
  }
}
