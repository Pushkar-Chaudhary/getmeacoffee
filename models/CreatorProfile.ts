import "server-only";
import mongoose, { Schema, type Document, type Model } from "mongoose";
import { CREATOR_CATEGORIES, type CreatorCategory } from "@/lib/constants";

export { CREATOR_CATEGORIES, type CreatorCategory };

export type CreatorAvailability = "accepting" | "busy" | "paused";

export interface IEsewaQrConfig {
  qrImageKey: string | null;
  esewaPhone: string;
  accountHolderName: string;
  isEnabled: boolean;
  updatedAt?: Date | null;
}

export interface ICreatorProfile extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  username: string;
  displayName: string;
  headline: string;
  bio: string;
  avatarUrl: string;
  supportMessage: string;
  category: CreatorCategory;
  availabilityStatus: CreatorAvailability;
  suggestedAmounts: number[];
  socialLinks: {
    portfolio?: string;
    website?: string;
    github?: string;
    x?: string;
    youtube?: string;
    instagram?: string;
    linkedin?: string;
  };
  esewaConfig: IEsewaQrConfig;
  showTotalReceived: boolean;
  isPublic: boolean;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CreatorProfileSchema = new Schema<ICreatorProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    headline: {
      type: String,
      default: "",
      trim: true,
      maxlength: 120,
    },
    bio: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1500,
    },
    avatarUrl: {
      type: String,
      default: "/chiya-cup.svg",
      trim: true,
      maxlength: 500,
    },
    supportMessage: {
      type: String,
      default:
        "Thank you for sharing a cup of chiya and supporting my independent work.",
      trim: true,
      maxlength: 300,
    },
    category: {
      type: String,
      enum: CREATOR_CATEGORIES,
      default: "Other",
      required: true,
    },
    availabilityStatus: {
      type: String,
      enum: ["accepting", "busy", "paused"],
      default: "accepting",
      required: true,
    },
    suggestedAmounts: {
      type: [Number],
      default: [50, 100, 200, 500],
      validate: {
        validator(amounts: number[]) {
          return (
            Array.isArray(amounts) &&
            amounts.length >= 1 &&
            amounts.length <= 6 &&
            amounts.every((n) => Number.isInteger(n) && n >= 10 && n <= 100000)
          );
        },
        message:
          "Suggested amounts must be 1 to 6 integer values between NPR 10 and NPR 100,000.",
      },
    },
    socialLinks: {
      portfolio: { type: String, default: "", trim: true, maxlength: 250 },
      website: { type: String, default: "", trim: true, maxlength: 250 },
      github: { type: String, default: "", trim: true, maxlength: 250 },
      x: { type: String, default: "", trim: true, maxlength: 250 },
      youtube: { type: String, default: "", trim: true, maxlength: 250 },
      instagram: { type: String, default: "", trim: true, maxlength: 250 },
      linkedin: { type: String, default: "", trim: true, maxlength: 250 },
    },
    esewaConfig: {
      qrImageKey: { type: String, default: null, trim: true },
      esewaPhone: { type: String, default: "", trim: true, maxlength: 20 },
      accountHolderName: { type: String, default: "", trim: true, maxlength: 100 },
      isEnabled: { type: Boolean, default: false },
      updatedAt: { type: Date, default: null },
    },
    showTotalReceived: {
      type: Boolean,
      default: true,
      required: true,
    },
    isPublic: {
      type: Boolean,
      default: true,
      required: true,
    },
    featured: {
      type: Boolean,
      default: false,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

CreatorProfileSchema.index({ isPublic: 1, featured: -1, createdAt: -1 });
CreatorProfileSchema.index({ isPublic: 1, category: 1 });
CreatorProfileSchema.index({
  isPublic: 1,
  category: 1,
  featured: -1,
  createdAt: -1,
  _id: -1,
});

export function isCreatorEsewaReady(profile: {
  esewaConfig?: Partial<IEsewaQrConfig> | null;
}): boolean {
  const cfg = profile.esewaConfig;
  return Boolean(
    cfg &&
      cfg.isEnabled &&
      cfg.qrImageKey &&
      cfg.esewaPhone &&
      cfg.accountHolderName
  );
}

export const CreatorProfile: Model<ICreatorProfile> =
  (mongoose.models.CreatorProfile as Model<ICreatorProfile> | undefined) ??
  mongoose.model<ICreatorProfile>("CreatorProfile", CreatorProfileSchema);
