import assert from "node:assert/strict";
import test from "node:test";
import { formatNpr, isValidUsernameFormat } from "../lib/format.ts";
import {
  creatorProfileUpdateSchema,
  directDonationSubmissionSchema,
  esewaQrConfigSchema,
  projectUpsertSchema,
  registerSchema,
  verifyOtpSchema,
} from "../lib/validation.ts";

test("formatNpr formats Nepali rupee amounts properly", () => {
  assert.equal(formatNpr(50), "NPR 50");
  assert.equal(formatNpr(1000), "NPR 1,000");
  assert.equal(formatNpr(125000), "NPR 1,25,000");
});

test("isValidUsernameFormat blocks reserved routes and invalid slugs", () => {
  assert.equal(isValidUsernameFormat("pushkar"), true);
  assert.equal(isValidUsernameFormat("nepal-dev-2026"), true);
  assert.equal(isValidUsernameFormat("admin"), false);
  assert.equal(isValidUsernameFormat("dashboard"), false);
  assert.equal(isValidUsernameFormat("api"), false);
  assert.equal(isValidUsernameFormat("login"), false);
  assert.equal(isValidUsernameFormat("ab"), false);
  assert.equal(isValidUsernameFormat("-bad"), false);
  assert.equal(isValidUsernameFormat("bad--slug"), false);
});

test("registerSchema enforces password match, strong password, and reserved handles", () => {
  const mismatch = registerSchema.safeParse({
    name: "Pushkar",
    email: "pushkar@gmail.com",
    password: "Password123",
    confirmPassword: "Password456",
    username: "pushkar",
  });
  assert.equal(mismatch.success, false);

  const good = registerSchema.safeParse({
    name: "Pushkar",
    email: "PUSHKAR@Gmail.com",
    password: "Password123",
    confirmPassword: "Password123",
    username: "Pushkar",
  });
  assert.equal(good.success, true);
  if (good.success) {
    assert.equal(good.data.email, "pushkar@gmail.com");
    assert.equal(good.data.username, "pushkar");
  }
});

test("verifyOtpSchema accepts exactly 6 digits", () => {
  assert.equal(
    verifyOtpSchema.safeParse({ email: "a@gmail.com", otp: "123456" }).success,
    true
  );
  assert.equal(
    verifyOtpSchema.safeParse({ email: "a@gmail.com", otp: "12345" }).success,
    false
  );
  assert.equal(
    verifyOtpSchema.safeParse({ email: "a@gmail.com", otp: "12ab56" }).success,
    false
  );
});

test("esewaQrConfigSchema validates Nepali 98/97 phone numbers", () => {
  assert.equal(
    esewaQrConfigSchema.safeParse({
      esewaPhone: "9841234567",
      accountHolderName: "Pushkar Adhikari",
      isEnabled: true,
    }).success,
    true
  );
  assert.equal(
    esewaQrConfigSchema.safeParse({
      esewaPhone: "12345",
      accountHolderName: "Pushkar",
      isEnabled: true,
    }).success,
    false
  );
});

test("directDonationSubmissionSchema validates NPR bounds and eSewa transaction reference", () => {
  for (const badAmount of [0, -50, 9, 100.5, 100001]) {
    const res = directDonationSubmissionSchema.safeParse({
      creatorUsername: "pushkar",
      amount: badAmount,
      transactionRef: "007ABCD",
    });
    assert.equal(res.success, false);
  }

  const ok = directDonationSubmissionSchema.safeParse({
    creatorUsername: "pushkar",
    supporterName: "Sita",
    amount: 200,
    transactionRef: "007abcd",
    message: "Great work!",
  });
  assert.equal(ok.success, true);
  if (ok.success) {
    assert.equal(ok.data.transactionRef, "007ABCD");
  }
});

test("creatorProfileUpdateSchema rejects javascript: URLs", () => {
  const res = creatorProfileUpdateSchema.safeParse({
    username: "pushkar",
    displayName: "Pushkar",
    avatarUrl: "javascript:alert(1)",
    suggestedAmounts: [50, 100],
    socialLinks: {
      portfolio: "",
      website: "https://example.com",
      github: "",
      x: "",
      youtube: "",
      instagram: "",
      linkedin: "",
    },
  });
  assert.equal(res.success, false);
});

test("projectUpsertSchema validates NPR goal, slug, and category", () => {
  const badGoal = projectUpsertSchema.safeParse({
    title: "Nepali Open Source Tool",
    slug: "nepali-open-source-tool",
    description: "Building an open-source Nepali transliteration package.",
    category: "Open-Source",
    goalAmountNpr: 100,
    status: "published",
  });
  assert.equal(badGoal.success, false);

  const ok = projectUpsertSchema.safeParse({
    title: "Nepali Open Source Tool",
    slug: "nepali-open-source-tool",
    description: "Building an open-source Nepali transliteration package for everyone.",
    category: "Open-Source",
    goalAmountNpr: 25000,
    status: "published",
  });
  assert.equal(ok.success, true);
});
