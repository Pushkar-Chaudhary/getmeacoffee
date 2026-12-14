import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { sendSecurityNotificationEmail } from "@/lib/email";
import { checkRateLimit, getIpFromRequest } from "@/lib/rate-limit";
import { hashOtp, hashPassword, timingSafeEqualString } from "@/lib/security";
import { resetPasswordSchema } from "@/lib/validation";
import { PasswordResetToken } from "@/models/PasswordResetToken";
import { User } from "@/models/User";

export async function POST(request: Request) {
  try {
    const ip = getIpFromRequest(request);
    const rate = await checkRateLimit(`reset-password:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many password reset attempts. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid password reset submission.",
        },
        { status: 400 }
      );
    }

    const { email, otp, password } = parsed.data;
    await connectToDatabase();

    const now = new Date();
    const record = await PasswordResetToken.findOne({
      email,
      usedAt: null,
      expiresAt: { $gt: now },
    }).sort({ createdAt: -1 });

    if (!record) {
      return NextResponse.json(
        { error: "This reset code is invalid or has expired." },
        { status: 400 }
      );
    }

    if (record.attempts >= record.maxAttempts) {
      await PasswordResetToken.updateOne({ _id: record._id }, { $set: { usedAt: now } });
      return NextResponse.json(
        { error: "Maximum attempts exceeded. Request a new password reset code." },
        { status: 400 }
      );
    }

    const matches = timingSafeEqualString(hashOtp(email, otp), record.otpHash);
    if (!matches) {
      const nextAttempts = record.attempts + 1;
      const exhausted = nextAttempts >= record.maxAttempts;
      await PasswordResetToken.updateOne(
        { _id: record._id },
        {
          $inc: { attempts: 1 },
          ...(exhausted ? { $set: { usedAt: now } } : {}),
        }
      );
      return NextResponse.json(
        {
          error: exhausted
            ? "Too many incorrect codes. Request a new password reset code."
            : `Incorrect reset code. ${record.maxAttempts - nextAttempts} attempt(s) remaining.`,
        },
        { status: 400 }
      );
    }

    const user = await User.findById(record.userId);
    if (!user || user.accountStatus === "disabled") {
      return NextResponse.json(
        { error: "Unable to reset password for this account." },
        { status: 400 }
      );
    }

    const claimed = await PasswordResetToken.findOneAndUpdate(
      { _id: record._id, usedAt: null },
      { $set: { usedAt: now } },
      { new: true }
    );
    if (!claimed) {
      return NextResponse.json(
        { error: "This reset code has already been used." },
        { status: 400 }
      );
    }

    const newHash = await hashPassword(password);
    const providers = new Set(user.authProviders);
    providers.add("credentials");

    user.passwordHash = newHash;
    user.passwordChangedAt = now;
    user.authProviders = Array.from(providers);
    await user.save();

    await PasswordResetToken.updateMany(
      { userId: user._id, usedAt: null },
      { $set: { usedAt: now } }
    );

    await sendSecurityNotificationEmail(
      user.email,
      user.name,
      "Your password was reset",
      "Your GetMeChiya password was changed using a 6-digit verification code, and previous sessions have been signed out."
    ).catch(() => {});

    return NextResponse.json({
      ok: true,
      message: "Your password has been updated. You can now sign in.",
    });
  } catch (error) {
    console.error("[auth/reset-password] Error:", error);
    return NextResponse.json(
      { error: "Failed to reset password." },
      { status: 500 }
    );
  }
}
