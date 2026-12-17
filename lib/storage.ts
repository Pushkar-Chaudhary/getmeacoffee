import "server-only";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";
import { GridFSBucket, type GridFSFile } from "mongodb";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { connectToDatabase } from "./db";
import {
  detectValidatedImageType,
  isValidStoredImageKey,
  MAX_IMAGE_UPLOAD_BYTES,
} from "./image-validation";

export type UploadBucket = "qr" | "screenshots" | "avatars";

const STORAGE_ROOT = path.join(process.cwd(), "storage", "uploads");
const GRIDFS_BUCKET = "uploads";

function usesSharedStorage(): boolean {
  return process.env.NODE_ENV === "production" || Boolean(process.env.MONGODB_URI);
}

async function getGridFsBucket(): Promise<GridFSBucket> {
  await connectToDatabase();
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error("MongoDB is not connected; shared upload storage is unavailable.");
  }
  return new GridFSBucket(db, { bucketName: GRIDFS_BUCKET });
}

function getBucketDir(bucket: UploadBucket): string {
  return path.join(STORAGE_ROOT, bucket);
}

export async function saveValidatedUpload(
  file: File,
  bucket: UploadBucket
): Promise<{ key: string; mimeType: string; sizeBytes: number }> {
  if (file.size <= 0) {
    throw new Error("Uploaded image file is empty.");
  }
  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    throw new Error("Image file exceeds the 2 MB upload limit.");
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const detected = detectValidatedImageType(buffer, file.type || null);

  if (!detected) {
    throw new Error("Invalid image file. Only valid PNG, JPG, and WEBP images are allowed.");
  }

  const key = `${crypto.randomUUID()}.${detected.ext}`;
  if (usesSharedStorage()) {
    const gridFs = await getGridFsBucket();
    const upload = gridFs.openUploadStream(key, {
      metadata: { bucket, mimeType: detected.mimeType },
    });
    await pipeline(Readable.from([buffer]), upload);
  } else {
    const dir = getBucketDir(bucket);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, key), buffer, { flag: "wx" });
  }

  return {
    key,
    mimeType: detected.mimeType,
    sizeBytes: buffer.byteLength,
  };
}

export async function readStoredUpload(
  bucket: UploadBucket,
  key: string
): Promise<{ buffer: Buffer; mimeType: string } | null> {
  if (!isValidStoredImageKey(key)) {
    return null;
  }

  if (usesSharedStorage()) {
    try {
      const gridFs = await getGridFsBucket();
      const file = await gridFs
        .find({ filename: key, "metadata.bucket": bucket })
        .sort({ uploadDate: -1 })
        .limit(1)
        .next();
      if (!file) return null;

      const chunks: Buffer[] = [];
      for await (const chunk of gridFs.openDownloadStream(file._id)) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      const ext = key.split(".").pop();
      const inferredMime = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
      const storedMime = file.metadata?.mimeType;
      return {
        buffer: Buffer.concat(chunks),
        mimeType: typeof storedMime === "string" ? storedMime : inferredMime,
      };
    } catch {
      return null;
    }
  }

  const filePath = path.join(getBucketDir(bucket), key);
  try {
    const buffer = await fs.readFile(filePath);
    const ext = key.split(".").pop();
    const mimeType =
      ext === "png"
        ? "image/png"
        : ext === "webp"
          ? "image/webp"
          : "image/jpeg";
    return { buffer, mimeType };
  } catch {
    return null;
  }
}

export async function deleteStoredUpload(
  bucket: UploadBucket,
  key: string | null | undefined
): Promise<void> {
  if (!key || !isValidStoredImageKey(key)) {
    return;
  }
  if (usesSharedStorage()) {
    try {
      const gridFs = await getGridFsBucket();
      const files = await gridFs
        .find({ filename: key, "metadata.bucket": bucket })
        .project<{ _id: GridFSFile["_id"] }>({ _id: 1 })
        .toArray();
      await Promise.all(files.map((file) => gridFs.delete(file._id)));
    } catch {
      // Best effort cleanup; a failed delete does not invalidate the primary update.
    }
    return;
  }

  const filePath = path.join(getBucketDir(bucket), key);
  await fs.unlink(filePath).catch(() => {});
}
