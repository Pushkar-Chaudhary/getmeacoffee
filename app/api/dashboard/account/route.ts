import { NextResponse } from "next/server";
import { getAuthenticatedUserOrNull } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/db";
import {
  sendSecurityNotificationEmail,
  sendVerificationOtpEmail,
} from "@/lib/email";
import {
  generateSixDigitOtp,
  hashOtp,
  hashPassword,
  verifyPassword,
} from "@/lib/security";
import { accountSettingsSchema, changePasswordSchema } from "@/lib/validation";
import { CreatorProfile } from "@/models/CreatorProfile";
import { EmailVerificationToken } from "@/models/EmailVerificationToken";
import { User } from "@/models/User";

export async function PATCH(request: Request) {
  try {
    const user = await getAuthenticatedUserOrNull();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const parsed = accountSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid account settings." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const { name, email, username, emailOnContribution, marketingEmails } = parsed.data;

    const [emailConflict, usernameConflict] = await Promise.all([
      User.exists({ email, _id: { $ne: user._id } }),
      CreatorProfile.exists({ username, userId: { $ne: user._id } }),
    ]);

    if (emailConflict) {
      return NextResponse.json(
        { error: "That email address is already registered to another account." },
        { status: 409 }
      );
    }
    if (usernameConflict) {
      return NextResponse.json(
        { error: "That creator handle is already taken." },
        { status: 409 }
      );
    }

    const emailChanged = user.email !== email;
    user.name = name;
    user.email = email;
    user.preferences = {
      emailOnContribution,
      marketingEmails,
    };
    if (emailChanged) {
      user.emailVerifiedAt = null;
    }
    await user.save();

    await CreatorProfile.findOneAndUpdate(
      { userId: user._id },
      { $set: { username } }
    );

    if (emailChanged) {
      const now = new Date();
      await EmailVerificationToken.updateMany(
        { userId: user._id, usedAt: null },
        { $set: { usedAt: now } }
      );
      const otp = generateSixDigitOtp();
      await EmailVerificationToken.create({
        userId: user._id,
        email: user.email,
        otpHash: hashOtp(user.email, otp),
        attempts: 0,
        maxAttempts: 5,
        lastSentAt: now,
        expiresAt: new Date(now.getTime() + 5 * 60 * 1000),
      });
      await sendVerificationOtpEmail(user.email, user.name, otp);
    }

    return NextResponse.json({
      ok: true,
      emailChanged,
      message: emailChanged
        ? "Account updated. Please verify your new email address."
        : "Account settings saved.",
    });
  } catch (error) {
    console.error("[dashboard/account PATCH] Error:", error);
    return NextResponse.json({ error: "Failed to update account." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const authUser = await getAuthenticatedUserOrNull();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid password submission." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const user = await User.findById(authUser._id).select("+passwordHash");
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (user.passwordHash) {
      if (!parsed.data.currentPassword) {
        return NextResponse.json(
          { error: "Current password is required." },
          { status: 400 }
        );
      }
      const valid = await verifyPassword(parsed.data.currentPassword, user.passwordHash);
      if (!valid) {
        return NextResponse.json(
          { error: "Current password is incorrect." },
          { status: 400 }
        );
      }
    }

    const providers = new Set(user.authProviders);
    providers.add("credentials");
    user.passwordHash = await hashPassword(parsed.data.newPassword);
    user.passwordChangedAt = new Date();
    user.authProviders = Array.from(providers);
    await user.save();

    await sendSecurityNotificationEmail(
      user.email,
      user.name,
      "Your password was changed",
      "Your Get Me a Coffee password was updated from Account Settings. Earlier active sessions have been signed out."
    ).catch(() => {});

    return NextResponse.json({
      ok: true,
      message: "Password updated successfully. Please sign in again on other devices.",
    });
  } catch (error) {
    console.error("[dashboard/account POST] Error:", error);
    return NextResponse.json({ error: "Failed to update password." }, { status: 500 });
  }
}
