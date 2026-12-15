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
      <div className="w-full rounded-md border border-[#D9C9B1] bg-[#FFF8EC] p-6 sm:p-8">
        <h1 className="font-display text-2xl font-semibold text-[#29231F]">
          Reset your password
        </h1>
        <p className="mt-1.5 text-sm text-[#756353]">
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
            <label htmlFor="email" className="block text-sm font-medium text-[#29231F]">
              Email address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@gmail.com"
              className="mt-1.5 w-full rounded-lg border border-[#D9C9B1] bg-[#F3E8D3] px-3.5 py-2.5 text-sm text-[#29231F] focus:border-[#75452B] focus:bg-[#FFF8EC] focus:outline-none focus:ring-1 focus:ring-[#75452B]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#75452B] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#38251D] disabled:opacity-60"
          >
            {submitting ? "Sending code..." : "Send 6-digit reset code"}
          </button>

          <p className="text-center text-sm text-[#756353]">
            <Link href="/login" className="font-medium text-[#75452B] hover:underline">
              Back to login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
