import { connection, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { escapeRegex } from "@/lib/security";
import { findActiveCreators } from "@/lib/public-directory";
import { CREATOR_CATEGORIES } from "@/models/CreatorProfile";

export async function GET(request: Request) {
  await connection();
  try {
    const url = new URL(request.url);
    const q = url.searchParams.get("q")?.trim().slice(0, 80) ?? "";
    const category = url.searchParams.get("category")?.trim() ?? "";

    await connectToDatabase();

    const filter: Record<string, unknown> = {
      isPublic: true,
    };

    if (
      category &&
      category !== "All" &&
      (CREATOR_CATEGORIES as readonly string[]).includes(category)
    ) {
      filter.category = category;
    }

    if (q) {
      const regex = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ displayName: regex }, { username: regex }, { headline: regex }];
    }

    const creators = await findActiveCreators(filter);

    return NextResponse.json({ creators });
  } catch (error) {
    console.error("[api/creators] Error:", error);
    return NextResponse.json({ error: "Failed to load creators." }, { status: 500 });
  }
}
