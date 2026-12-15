import "server-only";
import mongoose, { Schema, type Document, type Model } from "mongoose";
import { PROJECT_CATEGORIES, type ProjectCategory } from "@/lib/constants";

export type ProjectStatus = "draft" | "published" | "archived";

export interface IProjectUpdateEntry {
  _id?: mongoose.Types.ObjectId;
  title: string;
  body: string;
  createdAt: Date;
}

export interface IProject extends Document {
  _id: mongoose.Types.ObjectId;
  creatorId: mongoose.Types.ObjectId;
  creatorUserId: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  summary: string;
  description: string;
  coverImage: string;
  category: ProjectCategory;
  goalAmountNpr: number;
  raisedAmountNpr: number;
  deadline?: Date | null;
  status: ProjectStatus;
  updates: IProjectUpdateEntry[];
  createdAt: Date;
  updatedAt: Date;
}

const ProjectUpdateSchema = new Schema<IProjectUpdateEntry>(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
    createdAt: { type: Date, default: Date.now, required: true },
  },
  { _id: true }
);

const ProjectSchema = new Schema<IProject>(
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
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 80,
      match: /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/,
    },
    summary: {
      type: String,
      default: "",
      trim: true,
      maxlength: 220,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 5000,
    },
    coverImage: {
      type: String,
      default: "/chiya-cup.svg",
      trim: true,
      maxlength: 500,
    },
    category: {
      type: String,
      enum: PROJECT_CATEGORIES,
      default: "Open-Source",
      required: true,
    },
    goalAmountNpr: {
      type: Number,
      required: true,
      min: 500,
      max: 10000000,
      validate: {
        validator: Number.isInteger,
        message: "Goal amount must be a whole NPR integer.",
      },
    },
    raisedAmountNpr: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    deadline: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      required: true,
    },
    updates: {
      type: [ProjectUpdateSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

ProjectSchema.index({ status: 1, category: 1, createdAt: -1 });
ProjectSchema.index({ status: 1, createdAt: -1, _id: -1 });
ProjectSchema.index({ status: 1, category: 1, createdAt: -1, _id: -1 });
ProjectSchema.index({ creatorId: 1, status: 1, createdAt: -1 });
ProjectSchema.index({ creatorUserId: 1, createdAt: -1 });

export const Project: Model<IProject> =
  (mongoose.models.Project as Model<IProject> | undefined) ??
  mongoose.model<IProject>("Project", ProjectSchema);
