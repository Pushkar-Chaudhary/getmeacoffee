"use client";

import { AlertCircle, CupSoda } from "lucide-react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unverifiedHint, setUnverifiedHint] = useState(false);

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
    setError(null);
    setUnverifiedHint(false);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          username: username.trim().toLowerCase(),
          email: cleanEmail,
          password,
          confirmPassword,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || "Could not create account.");
        if (data.unverified) {
          setUnverifiedHint(true);
        }
        setSubmitting(false);
        return;
      }

      router.push(`/verify-email?email=${encodeURIComponent(cleanEmail)}&sent=1`);
    } catch {
      setError("Network error while creating your account.");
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
            Open your tea shop
          </h1>
          <p className="mt-1.5 text-sm text-[#68665E]">
            We’ll send a six-digit note to your email to make sure the keys get to you.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 space-y-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            {unverifiedHint && (
              <Link
                href={`/verify-email?email=${encodeURIComponent(email.trim().toLowerCase())}`}
                className="inline-block text-xs font-semibold underline"
              >
                Go to email verification screen
              </Link>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-[#292824]">
              Full name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Pushkar Adhikari"
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none focus:ring-1 focus:ring-[#292824]"
            />
          </div>

          <div>
            <label htmlFor="username" className="block text-sm font-medium text-[#292824]">
              Tea-shop handle
            </label>
            <div className="mt-1.5 flex rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] focus-within:border-[#292824] focus-within:bg-[#FFFFFF] focus-within:ring-1 focus-within:ring-[#292824]">
              <span className="inline-flex items-center border-r border-[#EAE6DE] px-3 text-xs text-[#68665E]">
                /creator/
              </span>
              <input
                id="username"
                name="username"
                type="text"
                required
                minLength={3}
                maxLength={30}
                pattern="[a-z0-9-]+"
                value={username}
                onChange={(e) =>
                  setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
                }
                placeholder="pushkar"
                className="w-full bg-transparent px-3 py-2.5 text-sm text-[#292824] focus:outline-none"
              />
            </div>
            <p className="mt-1 text-xs text-[#68665E]">
              Lowercase letters, numbers, and single hyphens (3–30 chars).
            </p>
          </div>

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
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none focus:ring-1 focus:ring-[#292824]"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-[#292824]">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none focus:ring-1 focus:ring-[#292824]"
            />
            <p className="mt-1 text-xs text-[#68665E]">
              At least 8 characters including letters and numbers.
            </p>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-[#292824]"
            >
              Confirm password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none focus:ring-1 focus:ring-[#292824]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#292824] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#292824] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Sending verification code..." : "Continue & verify email"}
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
              onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
              className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-[#EAE6DE] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#292824] transition-colors hover:border-[#A54A35]"
            >
              Continue with Google
            </button>
          </>
        )}

        <p className="mt-6 text-center text-xs text-[#68665E]">
          By creating an account, you agree to our{" "}
          <Link href="/terms" className="underline hover:text-[#292824]">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline hover:text-[#292824]">
            Privacy Policy
          </Link>
          .
        </p>

        <p className="mt-4 text-center text-sm text-[#68665E]">
          Already verified?{" "}
          <Link href="/login" className="font-medium text-[#292824] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
