import { createReadStream } from "node:fs";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { GridFSBucket, MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("Set MONGODB_URI to the target database before migrating uploads.");
}

const root = path.resolve("storage", "uploads");
const client = new MongoClient(uri, { maxPoolSize: 2 });
const mimeTypes = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };

try {
  await client.connect();
  const bucket = new GridFSBucket(client.db(), { bucketName: "uploads" });
  let copied = 0;
  let skipped = 0;

  for (const bucketName of ["qr", "screenshots", "avatars"]) {
    const directory = path.join(root, bucketName);
    let entries;
    try {
      entries = await readdir(directory, { withFileTypes: true });
    } catch (error) {
      if (error?.code === "ENOENT") continue;
      throw error;
    }

    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const filename = entry.name;
      if (!/^[0-9a-f-]{36}\.(?:jpg|jpeg|png|webp)$/i.test(filename)) {
        console.warn(`Skipping unexpected upload filename: ${filename}`);
        skipped += 1;
        continue;
      }

      const exists = await bucket
        .find({ filename, "metadata.bucket": bucketName })
        .limit(1)
        .hasNext();
      if (exists) {
        skipped += 1;
        continue;
      }

      const extension = filename.split(".").pop().toLowerCase();
      const upload = bucket.openUploadStream(filename, {
        metadata: { bucket: bucketName, mimeType: mimeTypes[extension] },
      });
      await pipeline(createReadStream(path.join(directory, filename)), upload);
      copied += 1;
    }
  }

  console.log(`Upload migration complete. Copied ${copied}; skipped ${skipped}.`);
} finally {
  await client.close();
}
