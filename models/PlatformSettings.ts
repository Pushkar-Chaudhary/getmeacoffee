import "server-only";
import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IPlatformSettings extends Document {
  _id: mongoose.Types.ObjectId;
  key: string;
  minContributionNpr: number;
  maxContributionNpr: number;
  platformFeePercent: number;
  maintenanceMode: boolean;
  allowNewRegistrations: boolean;
  updatedBy?: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const PlatformSettingsSchema = new Schema<IPlatformSettings>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "global",
    },
    minContributionNpr: {
      type: Number,
      required: true,
      default: 10,
      min: 10,
      max: 1000,
    },
    maxContributionNpr: {
      type: Number,
      required: true,
      default: 100000,
      min: 100,
      max: 500000,
    },
    platformFeePercent: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      max: 25,
    },
    maintenanceMode: {
      type: Boolean,
      required: true,
      default: false,
    },
    allowNewRegistrations: {
      type: Boolean,
      required: true,
      default: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export const PlatformSettings: Model<IPlatformSettings> =
  (mongoose.models.PlatformSettings as Model<IPlatformSettings> | undefined) ??
  mongoose.model<IPlatformSettings>("PlatformSettings", PlatformSettingsSchema);

export async function getPlatformSettings(): Promise<{
  minContributionNpr: number;
  maxContributionNpr: number;
  platformFeePercent: number;
  maintenanceMode: boolean;
  allowNewRegistrations: boolean;
}> {
  const existing = await PlatformSettings.findOne({ key: "global" }).lean();
  if (existing) {
    return {
      minContributionNpr: existing.minContributionNpr,
      maxContributionNpr: existing.maxContributionNpr,
      platformFeePercent: existing.platformFeePercent,
      maintenanceMode: existing.maintenanceMode,
      allowNewRegistrations: existing.allowNewRegistrations,
    };
  }

  const created = await PlatformSettings.findOneAndUpdate(
    { key: "global" },
    { $setOnInsert: { key: "global" } },
    { upsert: true, new: true }
  ).lean();

  return {
    minContributionNpr: created?.minContributionNpr ?? 10,
    maxContributionNpr: created?.maxContributionNpr ?? 100000,
    platformFeePercent: created?.platformFeePercent ?? 0,
    maintenanceMode: created?.maintenanceMode ?? false,
    allowNewRegistrations: created?.allowNewRegistrations ?? true,
  };
}
