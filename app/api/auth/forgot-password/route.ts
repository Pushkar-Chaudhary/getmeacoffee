import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { sendPasswordResetOtpEmail } from "@/lib/email";
import { isGmailConfigured } from "@/lib/env";
import { checkRateLimit, getIpFromRequest } from "@/lib/rate-limit";
import { generateSixDigitOtp, hashOtp } from "@/lib/security";
import { forgotPasswordSchema } from "@/lib/validation";
import { PasswordResetToken } from "@/models/PasswordResetToken";
import { User } from "@/models/User";

const OTP_TTL_MS = 5 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;

const GENERIC_RESPONSE = {
  ok: true,
  message:
    "If a verified account exists for that email address, a 6-digit password reset code has been sent.",
};

export async function POST(request: Request) {
  try {
    const ip = getIpFromRequest(request);
    const rate = await checkRateLimit(`forgot-password:${ip}`, 6, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many reset requests. Please wait before trying again." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!isGmailConfigured()) {
      return NextResponse.json(
        { error: "Gmail SMTP is not configured on the server." },
        { status: 503 }
      );
    }

    await connectToDatabase();
    const user = await User.findOne({ email: parsed.data.email });

    if (user && user.accountStatus === "active" && user.emailVerifiedAt) {
      const latest = await PasswordResetToken.findOne({ userId: user._id })
        .sort({ createdAt: -1 })
        .lean();

      if (latest?.lastSentAt) {
        const elapsed = Date.now() - new Date(latest.lastSentAt).getTime();
        if (elapsed < RESEND_COOLDOWN_MS) {
          const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
          return NextResponse.json(
            { error: `Please wait ${waitSeconds} second(s) before requesting another code.` },
            { status: 429 }
          );
        }
      }

      const now = new Date();
      const otp = generateSixDigitOtp();

      await PasswordResetToken.updateMany(
        { userId: user._id, usedAt: null },
        { $set: { usedAt: now } }
      );

      await PasswordResetToken.create({
        userId: user._id,
        email: user.email,
        otpHash: hashOtp(user.email, otp),
        attempts: 0,
        maxAttempts: 5,
        lastSentAt: now,
        expiresAt: new Date(now.getTime() + OTP_TTL_MS),
      });

      await sendPasswordResetOtpEmail(user.email, user.name, otp);
    }

    return NextResponse.json(GENERIC_RESPONSE);
  } catch (error) {
    console.error("[auth/forgot-password] Error:", error);
    return NextResponse.json(GENERIC_RESPONSE);
  }
}
