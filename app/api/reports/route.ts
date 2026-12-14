import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { checkRateLimit, getIpFromRequest } from "@/lib/rate-limit";
import { abuseReportSchema } from "@/lib/validation";
import { AbuseReport } from "@/models/AbuseReport";
import { CreatorProfile } from "@/models/CreatorProfile";

export async function POST(request: Request) {
  try {
    const ip = getIpFromRequest(request);
    const rate = await checkRateLimit(`report:${ip}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many reports submitted. Please wait before submitting another." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = abuseReportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid report submission." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    let creatorId = null;
    if (parsed.data.creatorUsername) {
      const creator = await CreatorProfile.findOne({
        username: parsed.data.creatorUsername,
      })
        .select("_id")
        .lean();
      creatorId = creator?._id ?? null;
    }

    await AbuseReport.create({
      creatorId,
      reporterEmail: parsed.data.reporterEmail,
      reason: parsed.data.reason,
      details: parsed.data.details,
    });

    return NextResponse.json(
      { ok: true, message: "Thank you. Your report has been recorded for review." },
      { status: 201 }
    );
  } catch (error) {
    console.error("[api/reports] Error:", error);
    return NextResponse.json({ error: "Failed to submit report." }, { status: 500 });
  }
}
