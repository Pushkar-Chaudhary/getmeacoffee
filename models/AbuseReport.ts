import "server-only";
import mongoose, { Schema, type Document, type Model } from "mongoose";

export type ReportStatus = "open" | "reviewing" | "resolved" | "dismissed";

export interface IAbuseReport extends Document {
  _id: mongoose.Types.ObjectId;
  creatorId?: mongoose.Types.ObjectId | null;
  contributionId?: mongoose.Types.ObjectId | null;
  reporterEmail: string;
  reason: string;
  details: string;
  status: ReportStatus;
  resolutionNote?: string | null;
  reviewedBy?: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const AbuseReportSchema = new Schema<IAbuseReport>(
  {
    creatorId: {
      type: Schema.Types.ObjectId,
      ref: "CreatorProfile",
      default: null,
    },
    contributionId: {
      type: Schema.Types.ObjectId,
      ref: "Contribution",
      default: null,
    },
    reporterEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 160,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    details: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1500,
    },
    status: {
      type: String,
      enum: ["open", "reviewing", "resolved", "dismissed"],
      default: "open",
      required: true,
    },
    resolutionNote: {
      type: String,
      default: null,
      trim: true,
      maxlength: 500,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

AbuseReportSchema.index({ status: 1, createdAt: -1 });
AbuseReportSchema.index({ creatorId: 1 });

export const AbuseReport: Model<IAbuseReport> =
  (mongoose.models.AbuseReport as Model<IAbuseReport> | undefined) ??
  mongoose.model<IAbuseReport>("AbuseReport", AbuseReportSchema);
