"use client";

import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const cleanEmail = email.trim().toLowerCase();
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || "Unable to process your request.");
        setSubmitting(false);
        return;
      }

      router.push(`/reset-password?email=${encodeURIComponent(cleanEmail)}&sent=1`);
    } catch {
      setError("Network error. Please try again.");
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
          Enter your verified email address. If an account matches, we will send
          a 6-digit reset code.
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

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-[#292824]">
              Email address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@gmail.com"
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none focus:ring-1 focus:ring-[#292824]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#292824] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#292824] disabled:opacity-60"
          >
            {submitting ? "Sending code..." : "Send 6-digit reset code"}
          </button>

          <p className="text-center text-sm text-[#68665E]">
            <Link href="/login" className="font-medium text-[#292824] hover:underline">
              Back to login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
