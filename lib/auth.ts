import "server-only";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { connectToDatabase } from "./db";
import {
  getEnv,
  getGoogleOAuthCredentials,
  isGoogleOAuthConfigured,
  requireAuthSecret,
} from "./env";
import { isValidUsernameFormat } from "./format";
import { sendGoogleWelcomeEmail } from "./email";
import { checkRateLimit, getIpFromHeaders } from "./rate-limit";
import { verifyPassword } from "./security";
import { loginSchema } from "./validation";
import { CreatorProfile } from "@/models/CreatorProfile";
import { User, type UserRole } from "@/models/User";

function slugifyCandidate(input: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
  if (base.length >= 3 && isValidUsernameFormat(base)) {
    return base;
  }
  return "creator";
}

async function generateUniqueUsername(seed: string): Promise<string> {
  const base = slugifyCandidate(seed);
  if (isValidUsernameFormat(base)) {
    const exists = await CreatorProfile.exists({ username: base });
    if (!exists) return base;
  }
  for (let i = 0; i < 8; i += 1) {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const candidate = `${base.slice(0, 24)}-${suffix}`;
    if (isValidUsernameFormat(candidate)) {
      const exists = await CreatorProfile.exists({ username: candidate });
      if (!exists) return candidate;
    }
  }
  return `creator-${Date.now().toString(36)}`;
}

async function sendGoogleWelcomeEmailOnce(userId: string): Promise<void> {
  const claimedAt = new Date();
  const staleClaimTime = new Date(claimedAt.getTime() - 10 * 60 * 1000);

  try {
    const user = await User.findOneAndUpdate(
      {
        _id: userId,
        welcomeEmailSentAt: null,
        $or: [
          { welcomeEmailClaimedAt: null },
          { welcomeEmailClaimedAt: { $lt: staleClaimTime } },
        ],
      },
      { $set: { welcomeEmailClaimedAt: claimedAt } },
      { new: true }
    )
      .select("email name")
      .lean();

    if (!user) return;

    try {
      const result = await sendGoogleWelcomeEmail(user.email, user.name);
      if (result.delivered) {
        await User.updateOne(
          { _id: userId, welcomeEmailClaimedAt: claimedAt },
          { $set: { welcomeEmailSentAt: new Date() } }
        );
      }
    } catch {
      // Email delivery failures should never prevent Google sign-in.
      console.error("[auth] Google welcome email could not be delivered.");
    } finally {
      await User.updateOne(
        { _id: userId, welcomeEmailClaimedAt: claimedAt },
        { $unset: { welcomeEmailClaimedAt: 1 } }
      ).catch(() => {});
    }
  } catch {
    // A welcome-email bookkeeping failure should never prevent sign-in either.
    console.error("[auth] Google welcome email could not be queued.");
  }
}

export function getAuthOptions(): NextAuthOptions {
  const env = getEnv();
  const isProd = env.NODE_ENV === "production";
  const secret = requireAuthSecret();

  const providers: NextAuthOptions["providers"] = [
    CredentialsProvider({
      id: "credentials",
      name: "Email and Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = loginSchema.safeParse(rawCredentials);
        if (!parsed.success) {
          throw new Error("Invalid email or password format.");
        }

        const ip = await getIpFromHeaders();
        const rl = await checkRateLimit(
          `login:${ip}:${parsed.data.email}`,
          10,
          15 * 60 * 1000
        );
        if (!rl.allowed) {
          throw new Error("Too many login attempts. Please wait 15 minutes and try again.");
        }

        await connectToDatabase();
        const user = await User.findOne({ email: parsed.data.email }).select(
          "+passwordHash"
        );

        if (!user || !user.passwordHash) {
          throw new Error("Invalid email or password.");
        }

        if (user.accountStatus === "disabled") {
          throw new Error("This account has been disabled. Contact support.");
        }

        const isValid = await verifyPassword(parsed.data.password, user.passwordHash);
        if (!isValid) {
          throw new Error("Invalid email or password.");
        }

        if (!user.emailVerifiedAt) {
          throw new Error("EMAIL_NOT_VERIFIED");
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image ?? undefined,
          role: user.role,
          emailVerified: Boolean(user.emailVerifiedAt),
        };
      },
    }),
  ];

  const googleCreds = getGoogleOAuthCredentials();
  if (isGoogleOAuthConfigured() && googleCreds.clientId && googleCreds.clientSecret) {
    providers.push(
      GoogleProvider({
        clientId: googleCreds.clientId,
        clientSecret: googleCreds.clientSecret,
        authorization: {
          params: {
            prompt: "select_account",
          },
        },
      })
    );
  }

  return {
    secret,
    session: {
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      updateAge: 24 * 60 * 60,
    },
    useSecureCookies: isProd,
    cookies: {
      sessionToken: {
        name: isProd ? "__Secure-next-auth.session-token" : "next-auth.session-token",
        options: {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          secure: isProd,
        },
      },
    },
    pages: {
      signIn: "/login",
      error: "/login",
    },
    providers,
    callbacks: {
      async signIn({ user, account, profile }) {
        if (!account || account.provider === "credentials") {
          return true;
        }

        if (account.provider === "google") {
          const googleProfile = profile as
            | { email?: string; email_verified?: boolean; sub?: string; picture?: string }
            | undefined;

          const email = (googleProfile?.email ?? user.email ?? "").toLowerCase().trim();
          const isGoogleEmailVerified = Boolean(googleProfile?.email_verified);

          if (!email || !isGoogleEmailVerified) {
            return "/login?error=OAuthEmailUnverified";
          }

          await connectToDatabase();
          let dbUser = await User.findOne({ email });

          if (dbUser) {
            if (dbUser.accountStatus === "disabled") {
              return "/login?error=AccountDisabled";
            }

            // Securely link Google only because Google verified ownership of this email.
            const providersSet = new Set(dbUser.authProviders);
            providersSet.add("google");
            dbUser.authProviders = Array.from(providersSet);
            if (!dbUser.googleId && account.providerAccountId) {
              dbUser.googleId = account.providerAccountId;
            }
            if (!dbUser.emailVerifiedAt) {
              dbUser.emailVerifiedAt = new Date();
            }
            if (!dbUser.image && user.image) {
              dbUser.image = user.image;
            }
            await dbUser.save();
          } else {
            dbUser = await User.create({
              name: user.name?.trim() || email.split("@")[0] || "Creator",
              email,
              passwordHash: null,
              role: "user",
              emailVerifiedAt: new Date(),
              accountStatus: "active",
              authProviders: ["google"],
              googleId: account.providerAccountId ?? null,
              image: user.image ?? null,
            });

            const username = await generateUniqueUsername(
              user.name || email.split("@")[0] || "creator"
            );
            await CreatorProfile.create({
              userId: dbUser._id,
              username,
              displayName: dbUser.name,
              avatarUrl: dbUser.image || "/chiya-cup.svg",
              suggestedAmounts: [100, 250, 500, 1000],
            });
          }

          await sendGoogleWelcomeEmailOnce(dbUser._id.toString());

          user.id = dbUser._id.toString();
          user.role = dbUser.role;
          user.emailVerified = Boolean(dbUser.emailVerifiedAt);
          return true;
        }

        return false;
      },

      async jwt({ token, user, trigger, session }) {
        if (user) {
          token.id = user.id;
          token.role = (user.role as UserRole | undefined) ?? "user";
          token.emailVerified = Boolean(user.emailVerified);
        }

        if (trigger === "update" && session) {
          if (typeof session.name === "string") {
            token.name = session.name;
          }
          if (typeof session.emailVerified === "boolean") {
            token.emailVerified = session.emailVerified;
          }
        }

        if (token.id) {
          await connectToDatabase();
          const dbUser = await User.findById(token.id)
            .select("name email role accountStatus emailVerifiedAt passwordChangedAt")
            .lean();

          if (!dbUser || dbUser.accountStatus === "disabled") {
            token.invalidated = true;
            return token;
          }

          if (dbUser.passwordChangedAt && typeof token.iat === "number") {
            const changedEpoch = Math.floor(dbUser.passwordChangedAt.getTime() / 1000);
            if (token.iat < changedEpoch) {
              token.invalidated = true;
              return token;
            }
          }

          token.name = dbUser.name;
          token.email = dbUser.email;
          token.role = dbUser.role;
          token.emailVerified = Boolean(dbUser.emailVerifiedAt);
          token.invalidated = false;
        }

        return token;
      },

      async session({ session, token }) {
        if (token.invalidated || !token.id) {
          return { ...session, user: undefined };
        }

        session.user = {
          id: String(token.id),
          name: token.name ?? "",
          email: token.email ?? "",
          image: typeof token.picture === "string" ? token.picture : null,
          role: (token.role as UserRole | undefined) ?? "user",
          emailVerified: Boolean(token.emailVerified),
        };
        return session;
      },
    },
  };
}
