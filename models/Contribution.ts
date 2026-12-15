import "server-only";
import mongoose, { Schema, type Document, type Model } from "mongoose";

export type DonationStatus = "PENDING" | "VERIFIED" | "REJECTED";
export type ContributionType = "tip" | "project";

export interface IContribution extends Document {
  _id: mongoose.Types.ObjectId;
  creatorId: mongoose.Types.ObjectId;
  creatorUserId: mongoose.Types.ObjectId;
  projectId?: mongoose.Types.ObjectId | null;
  contributionType: ContributionType;
  supporterName: string;
  amount: number;
  currency: "NPR";
  transactionRef: string;
  statusTokenHash?: string | null;
  message: string;
  isAnonymous: boolean;
  screenshotKey?: string | null;
  status: DonationStatus;
  verifiedAt?: Date | null;
  rejectedAt?: Date | null;
  rejectionReason?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const ContributionSchema = new Schema<IContribution>(
  {
    creatorId: {
      type: Schema.Types.ObjectId,
      ref: "CreatorProfile",
      required: true,
    },
    creatorUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      default: null,
    },
    contributionType: {
      type: String,
      enum: ["tip", "project"],
      default: "tip",
      required: true,
    },
    supporterName: {
      type: String,
      default: "Anonymous Supporter",
      trim: true,
      maxlength: 80,
    },
    amount: {
      type: Number,
      required: true,
      min: 10,
      max: 100000,
      validate: {
        validator: Number.isInteger,
        message: "Donation amount must be a whole NPR integer.",
      },
    },
    currency: {
      type: String,
      enum: ["NPR"],
      default: "NPR",
      required: true,
    },
    transactionRef: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      minlength: 4,
      maxlength: 64,
    },
    statusTokenHash: {
      type: String,
      default: null,
      select: false,
      trim: true,
    },
    message: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },
    isAnonymous: {
      type: Boolean,
      default: false,
      required: true,
    },
    screenshotKey: {
      type: String,
      default: null,
      trim: true,
    },
    status: {
      type: String,
      enum: ["PENDING", "VERIFIED", "REJECTED"],
      default: "PENDING",
      required: true,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    rejectedAt: {
      type: Date,
      default: null,
    },
    rejectionReason: {
      type: String,
      default: null,
      trim: true,
      maxlength: 300,
    },
  },
  {
    timestamps: true,
  }
);

ContributionSchema.index({ creatorId: 1, status: 1, createdAt: -1 });
ContributionSchema.index({ creatorUserId: 1, status: 1, createdAt: -1 });
ContributionSchema.index({ projectId: 1, status: 1, createdAt: -1 });
ContributionSchema.index({ status: 1, createdAt: -1 });

export const Contribution: Model<IContribution> =
  (mongoose.models.Contribution as Model<IContribution> | undefined) ??
  mongoose.model<IContribution>("Contribution", ContributionSchema);
