"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useState } from "react";

export default function ReportAbusePage() {
  const [creatorUsername, setCreatorUsername] = useState("");
  const [reporterEmail, setReporterEmail] = useState("");
  const [reason, setReason] = useState("Impersonation or fraud");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorUsername: creatorUsername.trim().toLowerCase() || undefined,
          reporterEmail: reporterEmail.trim().toLowerCase(),
          reason,
          details,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || "Unable to submit report.");
      } else {
        setSubmitted(true);
      }
    } catch {
      setError("Network error while submitting report.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
      <div className="rounded-md border border-[#D9C9B1] bg-[#FFF8EC] p-6 sm:p-8">
        <h1 className="font-display text-2xl font-semibold text-[#29231F]">
          Report a concern
        </h1>
        <p className="mt-2 text-sm text-[#756353]">
          Flag suspicious pages, impersonation, or policy violations for our
          review team.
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

        {submitted ? (
          <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Your report has been recorded. Administrators will review it
              shortly.
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="creatorUsername" className="block text-sm font-medium text-[#29231F]">
                Creator handle (optional)
              </label>
              <input
                id="creatorUsername"
                type="text"
                value={creatorUsername}
                onChange={(e) => setCreatorUsername(e.target.value)}
                placeholder="e.g. pushkar"
                className="mt-1.5 w-full rounded-lg border border-[#D9C9B1] bg-[#F3E8D3] px-3.5 py-2.5 text-sm text-[#29231F] focus:border-[#75452B] focus:bg-[#FFF8EC] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reporterEmail" className="block text-sm font-medium text-[#29231F]">
                Your email
              </label>
              <input
                id="reporterEmail"
                type="email"
                required
                value={reporterEmail}
                onChange={(e) => setReporterEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-[#D9C9B1] bg-[#F3E8D3] px-3.5 py-2.5 text-sm text-[#29231F] focus:border-[#75452B] focus:bg-[#FFF8EC] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reason" className="block text-sm font-medium text-[#29231F]">
                Reason
              </label>
              <select
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#D9C9B1] bg-[#F3E8D3] px-3.5 py-2.5 text-sm text-[#29231F] focus:border-[#75452B] focus:bg-[#FFF8EC] focus:outline-none"
              >
                <option value="Impersonation or fraud">Impersonation or fraud</option>
                <option value="Suspicious payment activity">Suspicious payment activity</option>
                <option value="Harassment or abusive content">Harassment or abusive content</option>
                <option value="Other policy concern">Other policy concern</option>
              </select>
            </div>

            <div>
              <label htmlFor="details" className="block text-sm font-medium text-[#29231F]">
                Details
              </label>
              <textarea
                id="details"
                required
                minLength={10}
                maxLength={1500}
                rows={4}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Describe what happened..."
                className="mt-1.5 w-full rounded-lg border border-[#D9C9B1] bg-[#F3E8D3] px-3.5 py-2.5 text-sm text-[#29231F] focus:border-[#75452B] focus:bg-[#FFF8EC] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#75452B] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#38251D] disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit report"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
