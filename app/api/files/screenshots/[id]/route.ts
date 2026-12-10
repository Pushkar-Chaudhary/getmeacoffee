import { connection, NextResponse } from "next/server";
import { getAuthenticatedUserOrNull } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { readStoredUpload } from "@/lib/storage";
import { Contribution } from "@/models/Contribution";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  await connection();
  const user = await getAuthenticatedUserOrNull();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  await connectToDatabase();

  const contribution = await Contribution.findById(id)
    .select("creatorUserId screenshotKey")
    .lean();

  if (!contribution || !contribution.screenshotKey) {
    return NextResponse.json({ error: "Screenshot not found." }, { status: 404 });
  }

  const isOwner = contribution.creatorUserId.toString() === user._id.toString();
  if (!isOwner && user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const file = await readStoredUpload("screenshots", contribution.screenshotKey);
  if (!file) {
    return NextResponse.json({ error: "Screenshot file missing." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      "Content-Type": file.mimeType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
