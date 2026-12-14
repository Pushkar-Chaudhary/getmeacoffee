import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { sendVerificationOtpEmail } from "@/lib/email";
import { isGmailConfigured } from "@/lib/env";
import { checkRateLimit, getIpFromRequest } from "@/lib/rate-limit";
import {
  generateSixDigitOtp,
  hashOtp,
  hashPassword,
} from "@/lib/security";
import { registerSchema } from "@/lib/validation";
import { CreatorProfile } from "@/models/CreatorProfile";
import { EmailVerificationToken } from "@/models/EmailVerificationToken";
import { getPlatformSettings } from "@/models/PlatformSettings";
import { User } from "@/models/User";

const OTP_TTL_MS = 5 * 60 * 1000;

export async function POST(request: Request) {
  try {
    const ip = getIpFromRequest(request);
    const rate = await checkRateLimit(`register:${ip}`, 8, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again shortly." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid registration details.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    if (!isGmailConfigured()) {
      return NextResponse.json(
        {
          error:
            "Gmail SMTP is not configured on the server (GMAIL_USER and GMAIL_APP_PASSWORD). Cannot send verification code.",
        },
        { status: 503 }
      );
    }

    await connectToDatabase();

    const settings = await getPlatformSettings();
    if (!settings.allowNewRegistrations) {
      return NextResponse.json(
        { error: "New creator registrations are currently paused." },
        { status: 403 }
      );
    }

    const { name, email, password, username } = parsed.data;

    const [existingEmail, existingUsername] = await Promise.all([
      User.findOne({ email }).select("_id emailVerifiedAt").lean(),
      CreatorProfile.exists({ username }),
    ]);

    if (existingEmail) {
      return NextResponse.json(
        {
          error: existingEmail.emailVerifiedAt
            ? "An account with this email already exists."
            : "An unverified account already exists for this email. Please verify using your OTP code.",
          unverified: !existingEmail.emailVerifiedAt,
        },
        { status: 409 }
      );
    }

    if (existingUsername) {
      return NextResponse.json(
        { error: "That creator handle is already taken. Please choose another." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    const createdUser = await User.create({
      name,
      email,
      passwordHash,
      role: "user",
      emailVerifiedAt: null,
      accountStatus: "active",
      authProviders: ["credentials"],
    });

    try {
      await CreatorProfile.create({
        userId: createdUser._id,
        username,
        displayName: name,
        avatarUrl: "/coffee-still.png",
        suggestedAmounts: [50, 100, 200, 500],
      });
    } catch (profileError) {
      await User.deleteOne({ _id: createdUser._id });
      throw profileError;
    }

    const otp = generateSixDigitOtp();
    const now = new Date();

    await EmailVerificationToken.updateMany(
      { userId: createdUser._id, usedAt: null },
      { $set: { usedAt: now } }
    );

    await EmailVerificationToken.create({
      userId: createdUser._id,
      email: createdUser.email,
      otpHash: hashOtp(createdUser.email, otp),
      attempts: 0,
      maxAttempts: 5,
      lastSentAt: now,
      expiresAt: new Date(now.getTime() + OTP_TTL_MS),
    });

    try {
      const mailResult = await sendVerificationOtpEmail(
        createdUser.email,
        createdUser.name,
        otp
      );
      if (!mailResult.delivered) {
        throw new Error("Gmail SMTP did not accept message.");
      }
    } catch (mailError) {
      await Promise.all([
        EmailVerificationToken.deleteMany({ userId: createdUser._id }),
        CreatorProfile.deleteOne({ userId: createdUser._id }),
        User.deleteOne({ _id: createdUser._id }),
      ]);
      console.error("[auth/register] Gmail delivery failed:", mailError);
      return NextResponse.json(
        {
          error:
            "Unable to send the verification code via Gmail SMTP. Check GMAIL_USER and GMAIL_APP_PASSWORD.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        message: "Verification code sent to your Gmail. Enter the 6-digit code within 5 minutes.",
        email: createdUser.email,
        username,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[auth/register] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unable to create account right now. Please try again." },
      { status: 500 }
    );
  }
}
