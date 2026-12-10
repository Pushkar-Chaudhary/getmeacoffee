export const MAX_IMAGE_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

export type AllowedImageExt = "png" | "jpg" | "webp";

export interface DetectedImageType {
  ext: AllowedImageExt;
  mimeType: "image/png" | "image/jpeg" | "image/webp";
}

/**
 * Validates actual file binary magic bytes against PNG, JPEG, and WEBP signatures.
 * Never trusts client-supplied filenames or Content-Type headers alone.
 */
export function detectValidatedImageType(
  buffer: Uint8Array,
  declaredMime?: string | null
): DetectedImageType | null {
  if (buffer.byteLength === 0 || buffer.byteLength > MAX_IMAGE_UPLOAD_BYTES) {
    return null;
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.byteLength >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    if (declaredMime && declaredMime !== "image/png") {
      return null;
    }
    return { ext: "png", mimeType: "image/png" };
  }

  // JPEG: FF D8 FF
  if (
    buffer.byteLength >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    if (
      declaredMime &&
      declaredMime !== "image/jpeg" &&
      declaredMime !== "image/jpg"
    ) {
      return null;
    }
    return { ext: "jpg", mimeType: "image/jpeg" };
  }

  // WEBP: "RIFF" .... "WEBP"
  if (
    buffer.byteLength >= 12 &&
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    if (declaredMime && declaredMime !== "image/webp") {
      return null;
    }
    return { ext: "webp", mimeType: "image/webp" };
  }

  return null;
}

export function isValidStoredImageKey(key: string): boolean {
  return /^[a-f0-9-]{16,64}\.(png|jpg|webp)$/.test(key);
}
