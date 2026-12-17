import { NextResponse } from "next/server";
import { getAuthenticatedUserOrNull } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { isValidStoredImageKey } from "@/lib/image-validation";
import { deleteStoredUpload, saveValidatedUpload } from "@/lib/storage";
import { CreatorProfile } from "@/models/CreatorProfile";

const DEFAULT_AVATAR = "/chiya-cup.svg";
const AVATAR_URL_PREFIX = "/api/files/avatars/";

function getStoredAvatarKey(avatarUrl: string | null | undefined): string | null {
  if (!avatarUrl?.startsWith(AVATAR_URL_PREFIX)) return null;
  const key = avatarUrl.slice(AVATAR_URL_PREFIX.length);
  return isValidStoredImageKey(key) ? key : null;
}

export async function POST(request: Request) {
  let savedKey: string | null = null;

  try {
    const user = await getAuthenticatedUserOrNull();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("avatar");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
    }
    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json({ error: "Profile photos must be 2 MB or smaller." }, { status: 400 });
    }

    await connectToDatabase();
    const profile = await CreatorProfile.findOne({ userId: user._id });
    if (!profile) {
      return NextResponse.json({ error: "Creator profile not found." }, { status: 404 });
    }

    const oldKey = getStoredAvatarKey(profile.avatarUrl);
    const saved = await saveValidatedUpload(file, "avatars");
    savedKey = saved.key;
    profile.avatarUrl = `${AVATAR_URL_PREFIX}${saved.key}`;
    await profile.save();

    if (oldKey && oldKey !== saved.key) {
      await deleteStoredUpload("avatars", oldKey);
    }

    return NextResponse.json({
      ok: true,
      avatarUrl: profile.avatarUrl,
    });
  } catch (error) {
    if (savedKey) {
      await deleteStoredUpload("avatars", savedKey);
    }
    const message =
      error instanceof Error &&
      (error.message.includes("Image file") || error.message.includes("Invalid image"))
        ? error.message
        : "Unable to upload profile photo. Please try again.";
    const status = message.startsWith("Unable") ? 500 : 400;
    console.error("[dashboard/profile/avatar POST] Error:", error);
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE() {
  try {
    const user = await getAuthenticatedUserOrNull();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const profile = await CreatorProfile.findOne({ userId: user._id });
    if (!profile) {
      return NextResponse.json({ error: "Creator profile not found." }, { status: 404 });
    }

    const oldKey = getStoredAvatarKey(profile.avatarUrl);
    profile.avatarUrl = DEFAULT_AVATAR;
    await profile.save();
    if (oldKey) {
      await deleteStoredUpload("avatars", oldKey);
    }

    return NextResponse.json({ ok: true, avatarUrl: DEFAULT_AVATAR });
  } catch (error) {
    console.error("[dashboard/profile/avatar DELETE] Error:", error);
    return NextResponse.json({ error: "Unable to remove profile photo." }, { status: 500 });
  }
}
