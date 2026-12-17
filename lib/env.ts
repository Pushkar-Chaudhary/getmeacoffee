import "server-only";
import { z } from "zod";

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  // APP_URL is validated when resolving the canonical URL so a malformed
  // deployment value can fall back safely instead of crashing every route.
  APP_URL: z.string().optional(),
  MONGODB_URI: z.string().min(1).optional(),
  AUTH_SECRET: z.string().min(16).optional(),
  NEXTAUTH_SECRET: z.string().min(16).optional(),
  AUTH_URL: z.string().url().optional(),
  NEXTAUTH_URL: z.string().url().optional(),

  AUTH_GOOGLE_ID: z.string().min(1).optional(),
  AUTH_GOOGLE_SECRET: z.string().min(1).optional(),
  GOOGLE_CLIENT_ID: z.string().min(1).optional(),
  GOOGLE_CLIENT_SECRET: z.string().min(1).optional(),

  GMAIL_USER: z.string().email().optional(),
  GMAIL_APP_PASSWORD: z.string().min(1).optional(),
  EMAIL_SERVER_USER: z.string().min(1).optional(),
  EMAIL_SERVER_PASSWORD: z.string().min(1).optional(),
  EMAIL_FROM: z.string().min(3).optional(),

  GOOGLE_SITE_VERIFICATION: z.string().min(1).optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

function normalizeOptional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

export function getEnv(): ServerEnv {
  const raw = {
    NODE_ENV: process.env.NODE_ENV,
    APP_URL: normalizeOptional(process.env.APP_URL),
    MONGODB_URI: normalizeOptional(process.env.MONGODB_URI),
    AUTH_SECRET: normalizeOptional(process.env.AUTH_SECRET),
    NEXTAUTH_SECRET: normalizeOptional(process.env.NEXTAUTH_SECRET),
    AUTH_URL: normalizeOptional(process.env.AUTH_URL),
    NEXTAUTH_URL: normalizeOptional(process.env.NEXTAUTH_URL),
    AUTH_GOOGLE_ID: normalizeOptional(process.env.AUTH_GOOGLE_ID),
    AUTH_GOOGLE_SECRET: normalizeOptional(process.env.AUTH_GOOGLE_SECRET),
    GOOGLE_CLIENT_ID: normalizeOptional(process.env.GOOGLE_CLIENT_ID),
    GOOGLE_CLIENT_SECRET: normalizeOptional(process.env.GOOGLE_CLIENT_SECRET),
    GMAIL_USER: normalizeOptional(process.env.GMAIL_USER),
    GMAIL_APP_PASSWORD: normalizeOptional(process.env.GMAIL_APP_PASSWORD),
    EMAIL_SERVER_USER: normalizeOptional(process.env.EMAIL_SERVER_USER),
    EMAIL_SERVER_PASSWORD: normalizeOptional(process.env.EMAIL_SERVER_PASSWORD),
    EMAIL_FROM: normalizeOptional(process.env.EMAIL_FROM),
    GOOGLE_SITE_VERIFICATION: normalizeOptional(process.env.GOOGLE_SITE_VERIFICATION),
  };

  const parsed = serverEnvSchema.safeParse(raw);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  return parsed.data;
}

export function requireAuthSecret(): string {
  const env = getEnv();
  const secret = env.AUTH_SECRET ?? env.NEXTAUTH_SECRET;
  if (!secret) {
    throw new Error(
      "AUTH_SECRET (minimum 16 characters) is required in .env to sign authentication sessions."
    );
  }
  return secret;
}

export function requireMongoUri(): string {
  const env = getEnv();
  if (!env.MONGODB_URI) {
    throw new Error("MONGODB_URI is required to connect to MongoDB Atlas.");
  }
  return env.MONGODB_URI;
}

export function getAppUrl(): string {
  const env = getEnv();
  const url = env.APP_URL ?? env.AUTH_URL ?? env.NEXTAUTH_URL;
  if (url) {
    try {
      const parsedUrl = new URL(url);
      if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
        // Never generate localhost links from production, even if Vercel
        // inherited a development APP_URL by mistake.
        if (
          env.NODE_ENV === "production" &&
          (parsedUrl.hostname === "localhost" || parsedUrl.hostname === "127.0.0.1")
        ) {
          return "https://getmeachiya.vercel.app";
        }
        return url.replace(/\/+$/, "");
      }
    } catch {
      // Fall through to a safe environment-specific default.
    }
  }
  if (env.NODE_ENV === "production") {
    return "https://getmeachiya.vercel.app";
  }
  return "http://localhost:3000";
}

export function getGoogleOAuthCredentials(): {
  clientId?: string;
  clientSecret?: string;
} {
  const env = getEnv();
  return {
    clientId: env.AUTH_GOOGLE_ID ?? env.GOOGLE_CLIENT_ID,
    clientSecret: env.AUTH_GOOGLE_SECRET ?? env.GOOGLE_CLIENT_SECRET,
  };
}

export function isGoogleOAuthConfigured(): boolean {
  const creds = getGoogleOAuthCredentials();
  return Boolean(creds.clientId && creds.clientSecret);
}

export function getGmailCredentials(): {
  user?: string;
  appPassword?: string;
  from?: string;
} {
  const env = getEnv();
  const user = env.GMAIL_USER ?? env.EMAIL_SERVER_USER;
  const appPassword = env.GMAIL_APP_PASSWORD ?? env.EMAIL_SERVER_PASSWORD;
  const from = env.EMAIL_FROM ?? (user ? `GetMeChiya <${user}>` : undefined);
  return { user, appPassword, from };
}

export function isGmailConfigured(): boolean {
  const creds = getGmailCredentials();
  return Boolean(creds.user && creds.appPassword);
}

export function validateStartupEnvironment(): {
  ok: boolean;
  warnings: string[];
} {
  const warnings: string[] = [];
  const env = getEnv();

  if (!env.MONGODB_URI) {
    warnings.push("MONGODB_URI is not set; database operations will fail until configured.");
  }
  if (!env.AUTH_SECRET && !env.NEXTAUTH_SECRET) {
    warnings.push("AUTH_SECRET is not set; authentication sign-in and sessions will fail.");
  }
  if (!isGmailConfigured()) {
    warnings.push("GMAIL_USER / GMAIL_APP_PASSWORD are not set; OTP verification emails cannot be sent via Gmail SMTP.");
  }

  return { ok: warnings.length === 0, warnings };
}
