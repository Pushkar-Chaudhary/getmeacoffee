import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { checkRateLimit, getIpFromRequest } from "@/lib/rate-limit";
import { hashOtp, timingSafeEqualString } from "@/lib/security";
import { verifyOtpSchema } from "@/lib/validation";
import { EmailVerificationToken } from "@/models/EmailVerificationToken";
import { User } from "@/models/User";

export async function POST(request: Request) {
  try {
    const ip = getIpFromRequest(request);
    const rate = await checkRateLimit(`verify-otp:${ip}`, 15, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many verification attempts. Please wait and try again." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = verifyOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid verification input." },
        { status: 400 }
      );
    }

    const { email, otp } = parsed.data;
    await connectToDatabase();

    const now = new Date();
    const record = await EmailVerificationToken.findOne({
      email,
      usedAt: null,
      expiresAt: { $gt: now },
    }).sort({ createdAt: -1 });

    if (!record) {
      return NextResponse.json(
        { error: "Verification code is invalid or has expired. Request a new code." },
        { status: 400 }
      );
    }

    if (record.attempts >= record.maxAttempts) {
      await EmailVerificationToken.updateOne(
        { _id: record._id },
        { $set: { usedAt: now } }
      );
      return NextResponse.json(
        { error: "Maximum attempts exceeded. Please request a new verification code." },
        { status: 400 }
      );
    }

    const candidateHash = hashOtp(email, otp);
    const matches = timingSafeEqualString(candidateHash, record.otpHash);

    if (!matches) {
      const nextAttempts = record.attempts + 1;
      const exhausted = nextAttempts >= record.maxAttempts;
      await EmailVerificationToken.updateOne(
        { _id: record._id },
        {
          $inc: { attempts: 1 },
          ...(exhausted ? { $set: { usedAt: now } } : {}),
        }
      );

      return NextResponse.json(
        {
          error: exhausted
            ? "Too many incorrect codes. Please request a new verification code."
            : `Incorrect verification code. ${record.maxAttempts - nextAttempts} attempt(s) remaining.`,
        },
        { status: 400 }
      );
    }

    // Atomic single-use claim
    const claimed = await EmailVerificationToken.findOneAndUpdate(
      { _id: record._id, usedAt: null },
      { $set: { usedAt: now } },
      { new: true }
    );

    if (!claimed) {
      return NextResponse.json(
        { error: "This verification code has already been used." },
        { status: 400 }
      );
    }

    await Promise.all([
      User.findOneAndUpdate(
        { _id: record.userId, email: record.email },
        { $set: { emailVerifiedAt: now } }
      ),
      EmailVerificationToken.updateMany(
        { userId: record.userId, usedAt: null },
        { $set: { usedAt: now } }
      ),
    ]);

    return NextResponse.json({
      ok: true,
      message: "Email verified successfully. You can now sign in.",
    });
  } catch (error) {
    console.error("[auth/verify-email] Error:", error);
    return NextResponse.json(
      { error: "Failed to verify email address." },
      { status: 500 }
    );
  }
}
