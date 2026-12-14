import { headers } from "next/headers";
import { createHash } from "node:crypto";
import { connectToDatabase } from "./db";
import mongoose from "mongoose";
import type { RateLimitResult } from "./rate-limit-core";

export type { RateLimitResult };

declare global {
  var __rateLimitIndexPromise: Promise<string> | undefined;
}

/** Shared fixed-window limiter. Mongo's atomic pipeline keeps limits consistent across instances. */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  await connectToDatabase();
  const db = mongoose.connection.db;
  if (!db) throw new Error("MongoDB is not connected; rate limiting is unavailable.");
  const collection = db.collection<{
    _id: string;
    count: number;
    resetAt: Date;
    expireAt: Date;
  }>("rate_limits");

  globalThis.__rateLimitIndexPromise ??= collection.createIndex(
    { expireAt: 1 },
    { expireAfterSeconds: 0, name: "rate_limit_expiration" }
  );
  await globalThis.__rateLimitIndexPromise;

  const now = new Date();
  const id = createHash("sha256").update(key).digest("hex");
  const result = await collection.findOneAndUpdate(
    { _id: id },
    [
      {
        $set: {
          count: {
            $cond: [
              { $gt: ["$resetAt", now] },
              { $add: [{ $ifNull: ["$count", 0] }, 1] },
              1,
            ],
          },
          resetAt: {
            $cond: [
              { $gt: ["$resetAt", now] },
              "$resetAt",
              new Date(now.getTime() + windowMs),
            ],
          },
        },
      },
      { $set: { expireAt: "$resetAt" } },
    ],
    { upsert: true, returnDocument: "after" }
  );

  if (!result) throw new Error("MongoDB did not return the rate limit counter.");
  const resetAt = new Date(result.resetAt as Date).getTime();
  const count = Number(result.count);
  return {
    allowed: count <= limit,
    remaining: Math.max(0, limit - count),
    resetAt,
    retryAfterSeconds: Math.max(1, Math.ceil((resetAt - Date.now()) / 1000)),
  };
}

export function getIpFromRequest(request: Request): string {
  const cloudflareIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cloudflareIp) return cloudflareIp;
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwardedFor = request.headers.get("x-forwarded-for");
  const forwardedLast = forwardedFor?.split(",").at(-1)?.trim();
  return forwardedLast || "unknown";
}

export async function getIpFromHeaders(): Promise<string> {
  const headerStore = await headers();
  const cloudflareIp = headerStore.get("cf-connecting-ip")?.trim();
  if (cloudflareIp) return cloudflareIp;
  const realIp = headerStore.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwardedFor = headerStore.get("x-forwarded-for");
  const forwardedLast = forwardedFor?.split(",").at(-1)?.trim();
  return forwardedLast || "unknown";
}
