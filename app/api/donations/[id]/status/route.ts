import mongoose from "mongoose";
import { connection, NextResponse } from "next/server";
import { hashToken } from "@/lib/security";
import { checkRateLimit, getIpFromRequest } from "@/lib/rate-limit";
import { Contribution } from "@/models/Contribution";
import { connectToDatabase } from "@/lib/db";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  await connection();
  try {
    const rate = await checkRateLimit(
      `donation-status:${getIpFromRequest(request)}`,
      240,
      15 * 60 * 1000
    );
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many status checks. Try again in a little while." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const { id } = await context.params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Confirmation not found." }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const token = typeof body?.statusToken === "string" ? body.statusToken : "";
    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return NextResponse.json({ error: "Confirmation not found." }, { status: 404 });
    }

    await connectToDatabase();
    const confirmation = await Contribution.findOne({
      _id: id,
      statusTokenHash: hashToken(token),
    })
      .select("+statusTokenHash status amount")
      .lean();

    if (!confirmation) {
      return NextResponse.json({ error: "Confirmation not found." }, { status: 404 });
    }

    return NextResponse.json(
      { status: confirmation.status, amount: confirmation.amount },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[api/donations status] Error:", error);
    return NextResponse.json({ error: "Unable to check confirmation status." }, { status: 500 });
  }
}
