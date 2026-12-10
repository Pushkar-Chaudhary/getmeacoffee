import "server-only";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import {
  detectValidatedImageType,
  isValidStoredImageKey,
  MAX_IMAGE_UPLOAD_BYTES,
} from "./image-validation";

export type UploadBucket = "qr" | "screenshots";

const STORAGE_ROOT = path.join(process.cwd(), "storage", "uploads");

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
  const dir = getBucketDir(bucket);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, key), buffer, { flag: "wx" });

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
  const filePath = path.join(getBucketDir(bucket), key);
  await fs.unlink(filePath).catch(() => {});
}
