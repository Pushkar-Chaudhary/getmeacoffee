import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUserOrNull } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/models/User";

const patchUserSchema = z.object({
  accountStatus: z.enum(["active", "disabled"]),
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
    if (id === admin._id.toString()) {
      return NextResponse.json(
        { error: "Administrators cannot disable their own account." },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = patchUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status value." }, { status: 400 });
    }

    await connectToDatabase();
    const updated = await User.findByIdAndUpdate(
      id,
      { $set: { accountStatus: parsed.data.accountStatus } },
      { new: true }
    )
      .select("name email role accountStatus createdAt")
      .lean();

    if (!updated) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, user: updated });
  } catch (error) {
    console.error("[admin/users PATCH] Error:", error);
    return NextResponse.json({ error: "Failed to update user." }, { status: 500 });
  }
}
