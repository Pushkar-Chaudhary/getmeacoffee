import { NextResponse } from "next/server";
import { getAuthenticatedUserOrNull } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { creatorProfileUpdateSchema } from "@/lib/validation";
import { CreatorProfile } from "@/models/CreatorProfile";

export async function GET() {
  try {
    const user = await getAuthenticatedUserOrNull();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const profile = await CreatorProfile.findOne({ userId: user._id }).lean();

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("[dashboard/profile GET] Error:", error);
    return NextResponse.json({ error: "Failed to load profile." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getAuthenticatedUserOrNull();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const parsed = creatorProfileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid profile data.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const data = parsed.data;
    if (data.isPublic && !user.emailVerifiedAt) {
      return NextResponse.json(
        {
          error:
            "Please verify your email address before publishing your public creator profile.",
        },
        { status: 403 }
      );
    }

    const conflict = await CreatorProfile.findOne({
      username: data.username,
      userId: { $ne: user._id },
    })
      .select("_id")
      .lean();

    if (conflict) {
      return NextResponse.json(
        { error: "That handle is already taken by another creator." },
        { status: 409 }
      );
    }

    const uniqueAmounts = Array.from(new Set(data.suggestedAmounts)).sort((a, b) => a - b);

    const updated = await CreatorProfile.findOneAndUpdate(
      { userId: user._id },
      {
        $set: {
          username: data.username,
          displayName: data.displayName,
          headline: data.headline,
          bio: data.bio,
          avatarUrl: data.avatarUrl || "/coffee-still.png",
          supportMessage: data.supportMessage,
          category: data.category,
          availabilityStatus: data.availabilityStatus,
          suggestedAmounts: uniqueAmounts,
          socialLinks: data.socialLinks,
          showTotalReceived: data.showTotalReceived,
          isPublic: data.isPublic,
        },
      },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    return NextResponse.json({ ok: true, profile: updated });
  } catch (error) {
    console.error("[dashboard/profile PATCH] Error:", error);
    return NextResponse.json({ error: "Failed to save profile." }, { status: 500 });
  }
}
