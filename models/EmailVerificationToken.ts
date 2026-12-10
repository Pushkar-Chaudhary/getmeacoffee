import "server-only";
import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IEmailVerificationToken extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  email: string;
  otpHash: string;
  attempts: number;
  maxAttempts: number;
  lastSentAt: Date;
  expiresAt: Date;
  usedAt?: Date | null;
  createdAt: Date;
}

const EmailVerificationTokenSchema = new Schema<IEmailVerificationToken>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    otpHash: {
      type: String,
      required: true,
    },
    attempts: {
      type: Number,
      default: 0,
      required: true,
    },
    maxAttempts: {
      type: Number,
      default: 5,
      required: true,
    },
    lastSentAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    usedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

EmailVerificationTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
EmailVerificationTokenSchema.index({ email: 1, usedAt: 1, createdAt: -1 });
EmailVerificationTokenSchema.index({ userId: 1 });

export const EmailVerificationToken: Model<IEmailVerificationToken> =
  (mongoose.models.EmailVerificationToken as Model<IEmailVerificationToken> | undefined) ??
  mongoose.model<IEmailVerificationToken>(
    "EmailVerificationToken",
    EmailVerificationTokenSchema
  );
