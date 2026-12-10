import { z } from "zod";
import { CREATOR_CATEGORIES, PROJECT_CATEGORIES } from "./constants.ts";
import { isValidUsernameFormat, normalizeUsername } from "./format.ts";

function isSafeHttpOrRelativeUrl(val: string): boolean {
  if (!val) return true;
  if (val.startsWith("/")) {
    return !val.startsWith("//");
  }
  try {
    const url = new URL(val);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters.")
      .max(80, "Name must be 80 characters or fewer."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address.")
      .max(160),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Password must be 128 characters or fewer.")
      .regex(/[A-Za-z]/, "Password must contain at least one letter.")
      .regex(/[0-9]/, "Password must contain at least one number."),
    confirmPassword: z.string().min(1, "Please confirm your password."),
    username: z
      .string()
      .trim()
      .transform(normalizeUsername)
      .refine(isValidUsernameFormat, {
        message:
          "Username must be 3-30 characters using lowercase letters, numbers, and single hyphens, and cannot be a reserved route.",
      }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const verifyOtpSchema = z.object({
  email: z.string().trim().toLowerCase().email("Valid email is required."),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Please enter the 6-digit verification code."),
});

export const resendOtpSchema = z.object({
  email: z.string().trim().toLowerCase().email("Valid email is required."),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Valid email required."),
  password: z.string().min(1, "Password is required."),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address."),
});

export const resetPasswordSchema = z
  .object({
    email: z.string().trim().toLowerCase().email("Valid email is required."),
    otp: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Please enter the 6-digit reset code."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128)
      .regex(/[A-Za-z]/, "Password must contain at least one letter.")
      .regex(/[0-9]/, "Password must contain at least one number."),
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const creatorProfileUpdateSchema = z.object({
  username: z
    .string()
    .trim()
    .transform(normalizeUsername)
    .refine(isValidUsernameFormat, {
      message:
        "Username must be 3-30 characters (lowercase letters, numbers, hyphens) and not reserved.",
    }),
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(80),
  headline: z.string().trim().max(120).optional().default(""),
  bio: z.string().trim().max(1500).optional().default(""),
  avatarUrl: z
    .string()
    .trim()
    .max(500)
    .refine(isSafeHttpOrRelativeUrl, "Avatar URL must be an http(s) URL or local path.")
    .optional()
    .default("/coffee-still.png"),
  supportMessage: z.string().trim().max(300).optional().default(""),
  category: z.enum(CREATOR_CATEGORIES).default("Other"),
  availabilityStatus: z.enum(["accepting", "busy", "paused"]).default("accepting"),
  suggestedAmounts: z
    .array(z.coerce.number().int().min(10).max(100000))
    .min(1, "Provide at least one suggested amount.")
    .max(6, "Provide up to 6 suggested amounts."),
  socialLinks: z
    .object({
      portfolio: z.string().trim().max(250).refine(isSafeHttpOrRelativeUrl, "Invalid URL.").optional().default(""),
      website: z.string().trim().max(250).refine(isSafeHttpOrRelativeUrl, "Invalid URL.").optional().default(""),
      github: z.string().trim().max(250).refine(isSafeHttpOrRelativeUrl, "Invalid URL.").optional().default(""),
      x: z.string().trim().max(250).refine(isSafeHttpOrRelativeUrl, "Invalid URL.").optional().default(""),
      youtube: z.string().trim().max(250).refine(isSafeHttpOrRelativeUrl, "Invalid URL.").optional().default(""),
      instagram: z.string().trim().max(250).refine(isSafeHttpOrRelativeUrl, "Invalid URL.").optional().default(""),
      linkedin: z.string().trim().max(250).refine(isSafeHttpOrRelativeUrl, "Invalid URL.").optional().default(""),
    })
    .optional()
    .default({
      portfolio: "",
      website: "",
      github: "",
      x: "",
      youtube: "",
      instagram: "",
      linkedin: "",
    }),
  showTotalReceived: z.boolean().default(true),
  isPublic: z.boolean().default(true),
});

export const esewaQrConfigSchema = z.object({
  esewaPhone: z
    .string()
    .trim()
    .regex(
      /^(98|97)\d{8}$/,
      "Enter a valid 10-digit Nepali mobile number registered with eSewa (e.g. 98XXXXXXXX)."
    ),
  accountHolderName: z
    .string()
    .trim()
    .min(2, "Enter the eSewa account holder's display name.")
    .max(100),
  isEnabled: z.boolean().default(true),
});

export const directDonationSubmissionSchema = z.object({
  creatorUsername: z
    .string()
    .trim()
    .transform(normalizeUsername)
    .refine(isValidUsernameFormat, "Invalid creator username."),
  projectSlug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/)
    .optional(),
  supporterName: z.string().trim().max(80).optional().default(""),
  isAnonymous: z.boolean().optional().default(false),
  amount: z.coerce
    .number()
    .int("Donation amount must be a whole NPR amount.")
    .min(10, "Minimum donation is NPR 10.")
    .max(100000, "Maximum single donation is NPR 100,000."),
  transactionRef: z
    .string()
    .trim()
    .toUpperCase()
    .min(4, "Enter your eSewa transaction ID / reference code.")
    .max(64, "Transaction reference must be 64 characters or fewer.")
    .regex(
      /^[A-Z0-9-]+$/,
      "Transaction reference may only contain letters, numbers, and hyphens."
    ),
  message: z.string().trim().max(500).optional().default(""),
});

export const donationVerificationDecisionSchema = z.object({
  decision: z.enum(["VERIFY", "REJECT"]),
  rejectionReason: z.string().trim().max(300).optional().default(""),
});

export const projectUpsertSchema = z.object({
  title: z.string().trim().min(3, "Project title must be at least 3 characters.").max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Project slug must be at least 3 characters.")
    .max(80)
    .regex(/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/, "Use lowercase letters, numbers, and hyphens."),
  summary: z.string().trim().max(220).optional().default(""),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters.")
    .max(5000),
  coverImage: z
    .string()
    .trim()
    .max(500)
    .refine(isSafeHttpOrRelativeUrl, "Cover image must be a valid http(s) URL or local path.")
    .optional()
    .default("/coffee-still.png"),
  category: z.enum(PROJECT_CATEGORIES).default("Open-Source"),
  goalAmountNpr: z.coerce
    .number()
    .int("Goal amount must be a whole NPR amount.")
    .min(500, "Minimum project goal is NPR 500.")
    .max(10000000, "Maximum project goal is NPR 1,00,00,000."),
  deadline: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
});

export const projectUpdateNoteSchema = z.object({
  title: z.string().trim().min(2).max(140),
  body: z.string().trim().min(10).max(2000),
});

export const accountSettingsSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(160),
  username: z
    .string()
    .trim()
    .transform(normalizeUsername)
    .refine(isValidUsernameFormat, "Invalid username format or reserved route."),
  emailOnContribution: z.boolean().default(true),
  marketingEmails: z.boolean().default(false),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required.").optional(),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters.")
    .max(128)
    .regex(/[A-Za-z]/, "Password must contain at least one letter.")
    .regex(/[0-9]/, "Password must contain at least one number."),
});

export const abuseReportSchema = z.object({
  creatorUsername: z.string().trim().toLowerCase().optional(),
  reporterEmail: z.string().trim().toLowerCase().email("Valid email required."),
  reason: z.string().trim().min(3).max(120),
  details: z.string().trim().min(10).max(1500),
});

export const platformSettingsUpdateSchema = z.object({
  minContributionNpr: z.coerce.number().int().min(10).max(1000),
  maxContributionNpr: z.coerce.number().int().min(100).max(500000),
  platformFeePercent: z.coerce.number().min(0).max(25),
  maintenanceMode: z.boolean(),
  allowNewRegistrations: z.boolean(),
});
