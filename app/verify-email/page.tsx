"use client";

import { AlertCircle, CheckCircle2, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function VerifyEmailOtpInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") ?? "";
  const justSent = searchParams.get("sent") === "1";

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(justSent ? 60 : 0);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(
    justSent
      ? "We sent a 6-digit verification code to your email. It expires in 5 minutes."
      : null
  );
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  async function handleVerify(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: otp.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Invalid verification code.");
        setSubmitting(false);
        return;
      }

      setVerified(true);
      setTimeout(() => {
        router.push("/login?verified=1");
      }, 1200);
    } catch {
      setError("Network error while verifying code.");
      setSubmitting(false);
    }
  }

  async function handleResend() {
    if (!email.trim()) {
      setError("Enter your registered email address first.");
      return;
    }
    setError(null);
    setInfo(null);
    setResending(true);

    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not resend verification code.");
        if (typeof data.retryAfterSeconds === "number") {
          setCooldown(data.retryAfterSeconds);
        }
      } else {
        setInfo(data.message || "Verification code sent.");
        setCooldown(60);
      }
    } catch {
      setError("Network error while resending code.");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-md items-center px-4 py-14 sm:px-6">
      <div className="w-full rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] text-[#292824]">
          <Mail className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <h1 className="font-display mt-4 text-2xl font-semibold text-[#292824]">
          Verify your email
        </h1>
        <p className="mt-1.5 text-sm text-[#68665E]">
          Enter the 6-digit code sent to your Gmail address. Codes expire after 5
          minutes.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {info && !verified && (
          <div className="mt-5 rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-3 text-sm text-[#292824]">
            {info}
          </div>
        )}

        {verified ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Email verified! Redirecting you to sign in...</span>
            </div>
            <Link
              href="/login?verified=1"
              className="block w-full rounded-lg bg-[#292824] px-4 py-2.5 text-center text-sm font-medium text-white"
            >
              Sign in now
            </Link>
          </div>
        ) : (
          <form onSubmit={handleVerify} className="mt-6 space-y-4">
            <div>
              <label htmlFor="verify-email" className="block text-sm font-medium text-[#292824]">
                Email address
              </label>
              <input
                id="verify-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gmail.com"
                className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="verify-otp" className="block text-sm font-medium text-[#292824]">
                6-digit verification code
              </label>
              <input
                id="verify-otp"
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-3 text-center font-mono text-xl tracking-[0.35em] text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || otp.length !== 6}
              className="w-full rounded-lg bg-[#292824] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#292824] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Verifying..." : "Verify email"}
            </button>

            <div className="flex items-center justify-between pt-2 text-xs text-[#68665E]">
              <button
                type="button"
                onClick={handleResend}
                disabled={resending || cooldown > 0}
                className="font-medium text-[#292824] hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              >
                {resending
                  ? "Sending..."
                  : cooldown > 0
                    ? `Resend code in ${cooldown}s`
                    : "Resend 6-digit code"}
              </button>

              <Link href="/login" className="hover:text-[#292824] hover:underline">
                Back to login
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-md items-center px-4 py-14">
          <div className="h-72 w-full animate-pulse rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF]" />
        </div>
      }
    >
      <VerifyEmailOtpInner />
    </Suspense>
  );
}
