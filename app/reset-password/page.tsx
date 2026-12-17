"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function ResetPasswordInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") ?? "";
  const justSent = searchParams.get("sent") === "1";

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: otp.trim(),
          password,
          confirmPassword,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || "Could not reset password.");
      } else {
        setDone(true);
        setTimeout(() => {
          router.push("/login?reset=1");
        }, 1200);
      }
    } catch {
      setError("Network error while resetting password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-md items-center px-4 py-14 sm:px-6">
      <div className="w-full rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6 sm:p-8">
        <h1 className="font-display text-2xl font-semibold text-[#292824]">
          Reset your password
        </h1>
        <p className="mt-1.5 text-sm text-[#68665E]">
          Enter the 6-digit code sent to your email and choose a new password.
        </p>

        {justSent && !error && !done && (
          <div className="mt-5 rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-3 text-sm text-[#292824]">
            If a verified account matches, a 6-digit reset code was sent (valid
            for 5 minutes).
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {done ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Your password has been updated. Redirecting to login...</span>
            </div>
            <Link
              href="/login?reset=1"
              className="block w-full rounded-lg bg-[#292824] px-4 py-2.5 text-center text-sm font-medium text-white"
            >
              Go to login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="reset-email" className="block text-sm font-medium text-[#292824]">
                Email address
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gmail.com"
                className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reset-otp" className="block text-sm font-medium text-[#292824]">
                6-digit reset code
              </label>
              <input
                id="reset-otp"
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.3em] text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[#292824]">
                New password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-[#292824]"
              >
                Confirm new password
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#292824] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#292824] disabled:opacity-60"
            >
              {submitting ? "Updating password..." : "Update password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-md items-center px-4 py-14">
          <div className="h-72 w-full animate-pulse rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF]" />
        </div>
      }
    >
      <ResetPasswordInner />
    </Suspense>
  );
}
