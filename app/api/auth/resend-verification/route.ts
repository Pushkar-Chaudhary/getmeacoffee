import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { sendVerificationOtpEmail } from "@/lib/email";
import { isGmailConfigured } from "@/lib/env";
import { checkRateLimit, getIpFromRequest } from "@/lib/rate-limit";
import { generateSixDigitOtp, hashOtp } from "@/lib/security";
import { resendOtpSchema } from "@/lib/validation";
import { EmailVerificationToken } from "@/models/EmailVerificationToken";
import { User } from "@/models/User";

const OTP_TTL_MS = 5 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;

const GENERIC_SUCCESS = {
  ok: true,
  message:
    "If an unverified account exists for that email, a 6-digit verification code has been sent.",
};

export async function POST(request: Request) {
  try {
    const ip = getIpFromRequest(request);
    const rate = await checkRateLimit(`resend-otp:${ip}`, 8, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many OTP requests. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = resendOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (!isGmailConfigured()) {
      return NextResponse.json(
        { error: "Gmail SMTP is not configured on the server." },
        { status: 503 }
      );
    }

    const { email } = parsed.data;
    await connectToDatabase();

    const user = await User.findOne({ email });
    if (!user || user.accountStatus === "disabled" || user.emailVerifiedAt) {
      return NextResponse.json(GENERIC_SUCCESS);
    }

    const latestToken = await EmailVerificationToken.findOne({
      userId: user._id,
    })
      .sort({ createdAt: -1 })
      .lean();

    if (latestToken?.lastSentAt) {
      const elapsed = Date.now() - new Date(latestToken.lastSentAt).getTime();
      if (elapsed < RESEND_COOLDOWN_MS) {
        const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
        return NextResponse.json(
          {
            error: `Please wait ${waitSeconds} second(s) before requesting a new code.`,
            retryAfterSeconds: waitSeconds,
          },
          { status: 429 }
        );
      }
    }

    const now = new Date();
    const otp = generateSixDigitOtp();

    await EmailVerificationToken.updateMany(
      { userId: user._id, usedAt: null },
      { $set: { usedAt: now } }
    );

    await EmailVerificationToken.create({
      userId: user._id,
      email: user.email,
      otpHash: hashOtp(user.email, otp),
      attempts: 0,
      maxAttempts: 5,
      lastSentAt: now,
      expiresAt: new Date(now.getTime() + OTP_TTL_MS),
    });

    await sendVerificationOtpEmail(user.email, user.name, otp);

    return NextResponse.json(GENERIC_SUCCESS);
  } catch (error) {
    console.error("[auth/resend-verification] Error:", error);
    return NextResponse.json(
      { error: "Unable to resend verification code." },
      { status: 500 }
    );
  }
}
