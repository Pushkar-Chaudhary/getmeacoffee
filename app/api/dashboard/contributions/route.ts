import { connection, NextResponse } from "next/server";
import { getAuthenticatedUserOrNull } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import { escapeRegex } from "@/lib/security";
import { Contribution } from "@/models/Contribution";

export async function GET(request: Request) {
  await connection();
  try {
    const user = await getAuthenticatedUserOrNull();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const status = url.searchParams.get("status")?.trim().toUpperCase() ?? "";
    const q = url.searchParams.get("q")?.trim().slice(0, 80) ?? "";

    await connectToDatabase();

    const filter: Record<string, unknown> = {
      creatorUserId: user._id,
    };

    if (["PENDING", "VERIFIED", "REJECTED"].includes(status)) {
      filter.status = status;
    }

    if (q) {
      const regex = new RegExp(escapeRegex(q), "i");
      filter.$or = [
        { supporterName: regex },
        { message: regex },
        { transactionRef: regex },
      ];
    }

    const docs = await Contribution.find(filter)
      .select(
        "supporterName amount currency transactionRef message isAnonymous screenshotKey status verifiedAt rejectedAt rejectionReason createdAt"
      )
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const contributions = docs.map((c) => ({
      _id: c._id.toString(),
      supporterName: c.isAnonymous ? "Anonymous Supporter" : c.supporterName,
      amount: c.amount,
      currency: c.currency,
      transactionRef: c.transactionRef,
      message: c.message,
      isAnonymous: c.isAnonymous,
      hasScreenshot: Boolean(c.screenshotKey),
      status: c.status,
      verifiedAt: c.verifiedAt ? c.verifiedAt.toISOString() : null,
      rejectedAt: c.rejectedAt ? c.rejectedAt.toISOString() : null,
      rejectionReason: c.rejectionReason ?? null,
      createdAt: c.createdAt.toISOString(),
    }));

    return NextResponse.json({ contributions });
  } catch (error) {
    console.error("[dashboard/contributions GET] Error:", error);
    return NextResponse.json(
      { error: "Failed to load donations." },
      { status: 500 }
    );
  }
}
