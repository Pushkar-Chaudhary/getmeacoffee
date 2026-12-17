"use client";

import { AlertCircle, CheckCircle2, CupSoda } from "lucide-react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function getSafeReturnUrl(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) {
    return "/dashboard";
  }
  return raw;
}

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = getSafeReturnUrl(searchParams.get("callbackUrl"));
  const urlError = searchParams.get("error");
  const isVerifiedBanner = searchParams.get("verified") === "1";
  const isResetBanner = searchParams.get("reset") === "1";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [error, setError] = useState<string | null>(
    urlError === "OAuthEmailUnverified"
      ? "Your Google account email must be verified to sign in."
      : urlError === "AccountDisabled"
        ? "This account has been disabled."
        : urlError
          ? "Authentication could not be completed. Please verify your environment configuration and try again."
          : null
  );

  useEffect(() => {
    let active = true;
    fetch("/api/auth/providers-status")
      .then((res) => (res.ok ? res.json() : { googleEnabled: false }))
      .then((data) => {
        if (active) setGoogleEnabled(Boolean(data.googleEnabled));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setNeedsVerification(false);

    try {
      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
        callbackUrl,
      });

      if (!result || result.error) {
        if (result?.error === "EMAIL_NOT_VERIFIED") {
          setNeedsVerification(true);
          setError("Please verify your email with the 6-digit OTP code before logging in.");
        } else {
          setError(result?.error || "Invalid email or password.");
        }
        setSubmitting(false);
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-md items-center px-4 py-14 sm:px-6">
      <div className="w-full rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="mb-7">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] text-[#292824]">
            <CupSoda className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <h1 className="font-display mt-4 text-2xl font-semibold text-[#292824]">
            Come on in
          </h1>
          <p className="mt-1.5 text-sm text-[#68665E]">
            Sign in to open your tea shop and see who stopped by.
          </p>
        </div>

        {(isVerifiedBanner || isResetBanner) && !error && (
          <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {isVerifiedBanner
                ? "Email verified! Sign in with your password below."
                : "Password updated! Sign in with your new password."}
            </span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 space-y-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            {needsVerification && (
              <Link
                href={`/verify-email?email=${encodeURIComponent(email.trim().toLowerCase())}`}
                className="inline-block text-xs font-semibold underline"
              >
                Enter 6-digit verification code
              </Link>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-[#292824]">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@gmail.com"
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#292824] placeholder:text-[#68665E]/60 focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none focus:ring-1 focus:ring-[#292824]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="block text-sm font-medium text-[#292824]">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-[#292824] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none focus:ring-1 focus:ring-[#292824]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#292824] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#292824] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Opening..." : "Come on in"}
          </button>
        </form>

        {googleEnabled && (
          <>
            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#EAE6DE]" />
              <span className="text-xs text-[#68665E]">or</span>
              <div className="h-px flex-1 bg-[#EAE6DE]" />
            </div>

            <button
              type="button"
              onClick={() => signIn("google", { callbackUrl })}
              className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-[#EAE6DE] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#292824] transition-colors hover:border-[#A54A35]"
            >
              <span>Continue with Google</span>
            </button>
          </>
        )}

        <p className="mt-6 text-center text-sm text-[#68665E]">
          New to GetMeChiya?{" "}
          <Link href="/signup" className="font-medium text-[#292824] hover:underline">
            Open your tea shop
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-md items-center px-4 py-14">
          <div className="h-80 w-full animate-pulse rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF]" />
        </div>
      }
    >
      <LoginFormInner />
    </Suspense>
  );
}
