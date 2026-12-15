"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function VerifyEmailBanner({ email }: { email: string }) {
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleResend() {
    setSending(true);
    setError(null);
    setStatus(null);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not resend verification code.");
      } else {
        setStatus(data.message || "6-digit verification code sent.");
      }
    } catch {
      setError("Network error while sending verification code.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mb-6 rounded-md border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-950">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <p className="font-medium">Verify your email address ({email})</p>
            <p className="text-xs text-amber-800">
              Confirm your 6-digit OTP to unlock publishing and eSewa setup.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleResend}
            disabled={sending}
            className="rounded-lg border border-amber-300 bg-[#FFF8EC] px-3 py-1.5 text-xs font-medium text-amber-950 hover:bg-amber-100 disabled:opacity-60"
          >
            {sending ? "Sending..." : "Send OTP"}
          </button>
          <Link
            href={`/verify-email?email=${encodeURIComponent(email)}`}
            className="rounded-lg bg-[#75452B] px-3 py-1.5 text-xs font-medium text-white"
          >
            Enter code
          </Link>
        </div>
      </div>
      {status && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-800">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>{status}</span>
        </p>
      )}
      {error && <p className="mt-2 text-xs text-red-700">{error}</p>}
    </div>
  );
}
