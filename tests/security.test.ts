import assert from "node:assert/strict";
import test from "node:test";
import { detectValidatedImageType } from "../lib/image-validation.ts";
import {
  escapeRegex,
  generateRandomToken,
  generateSixDigitOtp,
  getSafeCallbackPath,
  hashOtp,
  hashPassword,
  hashToken,
  timingSafeEqualString,
  verifyPassword,
} from "../lib/security.ts";

test("hashPassword hashes with bcrypt and verifyPassword validates correctly", async () => {
  const plain = "CoffeeNepal2026!";
  const hashed = await hashPassword(plain);

  assert.notEqual(hashed, plain);
  assert.ok(hashed.startsWith("$2a$") || hashed.startsWith("$2b$"));
  assert.equal(await verifyPassword(plain, hashed), true);
  assert.equal(await verifyPassword("WrongPassword1", hashed), false);
  assert.equal(await verifyPassword("", hashed), false);
});

test("generateSixDigitOtp and hashOtp create 6-digit email-bound hashes", () => {
  const otp = generateSixDigitOtp();
  assert.match(otp, /^\d{6}$/);
  assert.equal(hashOtp("User@Gmail.com", otp), hashOtp("user@gmail.com", otp));
  assert.notEqual(hashOtp("a@gmail.com", otp), hashOtp("b@gmail.com", otp));
});

test("generateRandomToken and hashToken produce deterministic SHA-256 digests", () => {
  const token1 = generateRandomToken(32);
  const token2 = generateRandomToken(32);
  assert.equal(token1.length, 64);
  assert.notEqual(token1, token2);
  assert.equal(hashToken(token1), hashToken(token1));
  assert.notEqual(hashToken(token1), token1);
});

test("getSafeCallbackPath prevents open redirects", () => {
  assert.equal(getSafeCallbackPath("/dashboard"), "/dashboard");
  assert.equal(getSafeCallbackPath("/dashboard/profile?tab=1"), "/dashboard/profile?tab=1");
  assert.equal(getSafeCallbackPath("https://evil.example/phish"), "/dashboard");
  assert.equal(getSafeCallbackPath("//evil.example"), "/dashboard");
  assert.equal(getSafeCallbackPath("/\\evil.example"), "/dashboard");
  assert.equal(getSafeCallbackPath(null), "/dashboard");
});

test("escapeRegex neutralizes regex metacharacters", () => {
  const raw = "pushkar.*(admin)+?[a-z]";
  const escaped = escapeRegex(raw);
  const re = new RegExp(escaped);
  assert.equal(re.test(raw), true);
  assert.equal(re.test("pushkar123admin"), false);
});

test("timingSafeEqualString compares equal and unequal lengths safely", () => {
  assert.equal(timingSafeEqualString("abc123", "abc123"), true);
  assert.equal(timingSafeEqualString("abc123", "abc124"), false);
  assert.equal(timingSafeEqualString("abc", "abcd"), false);
});

test("detectValidatedImageType validates magic bytes and rejects forged files", () => {
  const pngMagic = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
  assert.deepEqual(detectValidatedImageType(pngMagic, "image/png"), {
    ext: "png",
    mimeType: "image/png",
  });
  // Mismatched MIME header rejected
  assert.equal(detectValidatedImageType(pngMagic, "image/jpeg"), null);

  const jpgMagic = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
  assert.deepEqual(detectValidatedImageType(jpgMagic, "image/jpeg"), {
    ext: "jpg",
    mimeType: "image/jpeg",
  });

  // HTML payload masquerading as image/png is rejected
  const fakePng = Buffer.from("<script>alert(1)</script>");
  assert.equal(detectValidatedImageType(fakePng, "image/png"), null);
});
