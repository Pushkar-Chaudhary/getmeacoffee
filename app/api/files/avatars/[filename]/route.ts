import { connection, NextResponse } from "next/server";
import { readStoredUpload } from "@/lib/storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  await connection();
  const { filename } = await context.params;
  const file = await readStoredUpload("avatars", filename);

  if (!file) {
    return NextResponse.json({ error: "Profile image not found." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      "Content-Type": file.mimeType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
