import "server-only";
import mongoose, { Schema, type Document, type Model } from "mongoose";

export type UserRole = "user" | "admin";
export type AccountStatus = "active" | "disabled";

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash?: string | null;
  role: UserRole;
  emailVerifiedAt?: Date | null;
  accountStatus: AccountStatus;
  authProviders: string[];
  googleId?: string | null;
  image?: string | null;
  passwordChangedAt?: Date | null;
  welcomeEmailSentAt?: Date | null;
  welcomeEmailClaimedAt?: Date | null;
  preferences: {
    emailOnContribution: boolean;
    marketingEmails: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 160,
    },
    passwordHash: {
      type: String,
      default: null,
      select: false,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
      required: true,
    },
    emailVerifiedAt: {
      type: Date,
      default: null,
    },
    accountStatus: {
      type: String,
      enum: ["active", "disabled"],
      default: "active",
      required: true,
    },
    authProviders: {
      type: [String],
      default: ["credentials"],
    },
    googleId: {
      type: String,
      default: null,
      sparse: true,
    },
    image: {
      type: String,
      default: null,
      maxlength: 500,
    },
    passwordChangedAt: {
      type: Date,
      default: null,
    },
    welcomeEmailSentAt: {
      type: Date,
      default: null,
    },
    welcomeEmailClaimedAt: {
      type: Date,
      default: null,
    },
    preferences: {
      emailOnContribution: {
        type: Boolean,
        default: true,
      },
      marketingEmails: {
        type: Boolean,
        default: false,
      },
    },
  },
  {
    timestamps: true,
  }
);

UserSchema.index({ accountStatus: 1, createdAt: -1 });
UserSchema.index({ role: 1 });

export const User: Model<IUser> =
  (mongoose.models.User as Model<IUser> | undefined) ??
  mongoose.model<IUser>("User", UserSchema);
