"use client";

import { AlertCircle, CheckCircle2, Eye, Search, XCircle } from "lucide-react";
import { useState } from "react";
import { formatDateTimeNp, formatNpr } from "@/lib/format";

export interface DashboardContributionRow {
  _id: string;
  supporterName: string;
  amount: number;
  currency: "NPR";
  transactionRef: string;
  message: string;
  isAnonymous: boolean;
  hasScreenshot: boolean;
  status: "PENDING" | "VERIFIED" | "REJECTED";
  verifiedAt: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
}

export default function ContributionsClient({
  initialRows,
}: {
  initialRows: DashboardContributionRow[];
}) {
  const [rows, setRows] = useState<DashboardContributionRow[]>(initialRows);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [screenshotModalId, setScreenshotModalId] = useState<string | null>(null);

  async function applyFilters(nextQ: string, nextStatus: string) {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (nextQ.trim()) params.set("q", nextQ.trim());
      if (nextStatus !== "ALL") params.set("status", nextStatus);

      const res = await fetch(`/api/dashboard/contributions?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setRows(data.contributions ?? []);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleDecision(id: string, decision: "VERIFY" | "REJECT") {
    setProcessingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/dashboard/contributions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision,
          rejectionReason:
            decision === "REJECT" ? "Transaction could not be confirmed in eSewa." : "",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not update donation status.");
        return;
      }

      setRows((prev) =>
        prev.map((row) =>
          row._id === id
            ? {
                ...row,
                status: data.donation.status,
                verifiedAt: data.donation.verifiedAt,
                rejectedAt: data.donation.rejectedAt,
                rejectionReason: data.donation.rejectionReason,
              }
            : row
        )
      );
    } catch {
      setError("Network error while updating donation status.");
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          applyFilters(query, status);
        }}
        className="mt-6 grid gap-3 rounded-xl border border-[#E9E3DC] bg-white p-4 sm:grid-cols-[1fr_180px_auto]"
      >
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#81766E]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search supporter, message, or eSewa reference..."
            aria-label="Search donations"
            className="w-full rounded-lg border border-[#E9E3DC] bg-[#FAF8F4] py-2 pl-9 pr-3 text-sm text-[#29231F] focus:border-[#563B2E] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            applyFilters(query, e.target.value);
          }}
          aria-label="Filter by verification status"
          className="rounded-lg border border-[#E9E3DC] bg-[#FAF8F4] px-3 py-2 text-sm text-[#29231F] focus:border-[#563B2E] focus:outline-none"
        >
          <option value="ALL">All statuses</option>
          <option value="PENDING">Pending verification</option>
          <option value="VERIFIED">Verified</option>
          <option value="REJECTED">Rejected</option>
        </select>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-[#563B2E] px-4 py-2 text-sm font-medium text-white hover:bg-[#462F24] disabled:opacity-60"
        >
          {loading ? "Filtering..." : "Filter"}
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-6 rounded-xl border border-[#E9E3DC] bg-white">
        {rows.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#81766E]">
            No donations match the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E9E3DC] bg-[#FAF8F4] text-xs text-[#81766E]">
                  <th className="px-4 py-3 font-medium">Supporter</th>
                  <th className="px-4 py-3 font-medium">Message</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">eSewa Ref</th>
                  <th className="px-4 py-3 font-medium">Screenshot</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E3DC]">
                {rows.map((row) => (
                  <tr key={row._id} className="align-top">
                    <td className="px-4 py-3.5 font-medium text-[#29231F]">
                      {row.supporterName}
                    </td>
                    <td className="max-w-xs px-4 py-3.5 text-xs text-[#29231F]/80">
                      {row.message || <span className="text-[#81766E]">—</span>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[#29231F]">
                      {formatNpr(row.amount)}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#29231F]">
                      {row.transactionRef}
                    </td>
                    <td className="px-4 py-3.5">
                      {row.hasScreenshot ? (
                        <button
                          type="button"
                          onClick={() => setScreenshotModalId(row._id)}
                          className="inline-flex items-center gap-1 rounded border border-[#E9E3DC] bg-[#FAF8F4] px-2.5 py-1 text-xs font-medium text-[#563B2E] hover:border-[#A67C5B]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View</span>
                        </button>
                      ) : (
                        <span className="text-xs text-[#81766E]">None</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          row.status === "VERIFIED"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                            : row.status === "PENDING"
                              ? "border-amber-200 bg-amber-50 text-amber-800"
                              : "border-red-200 bg-red-50 text-red-800"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#81766E]">
                      {formatDateTimeNp(row.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      {row.status === "PENDING" ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={processingId === row._id}
                            onClick={() => handleDecision(row._id, "VERIFY")}
                            className="inline-flex items-center gap-1 rounded bg-[#563B2E] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#462F24] disabled:opacity-60"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Verify</span>
                          </button>
                          <button
                            type="button"
                            disabled={processingId === row._id}
                            onClick={() => handleDecision(row._id, "REJECT")}
                            className="inline-flex items-center gap-1 rounded border border-[#E9E3DC] bg-white px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-[#81766E]">Reviewed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Secure Authenticated Screenshot Modal */}
      {screenshotModalId && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-lg rounded-xl border border-[#E9E3DC] bg-white p-5">
            <div className="flex items-center justify-between border-b border-[#E9E3DC] pb-3">
              <h2 className="font-display text-lg font-semibold text-[#29231F]">
                Submitted payment screenshot
              </h2>
              <button
                type="button"
                onClick={() => setScreenshotModalId(null)}
                className="rounded border border-[#E9E3DC] px-2.5 py-1 text-xs font-medium text-[#29231F]"
              >
                Close
              </button>
            </div>
            <div className="mt-4 flex justify-center bg-[#FAF8F4] p-3 rounded-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/files/screenshots/${screenshotModalId}`}
                alt="Supporter eSewa payment screenshot"
                className="max-h-[70vh] w-auto rounded object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
