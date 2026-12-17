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
        className="mt-6 grid gap-3 border-y border-[#EAE6DE] bg-[#FFFFFF] p-4 sm:grid-cols-[1fr_180px_auto]"
      >
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#68665E]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chiya friend, note, or eSewa reference..."
            aria-label="Search cups shared"
            className="w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] py-2 pl-9 pr-3 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            applyFilters(query, e.target.value);
          }}
          aria-label="Filter by confirmation status"
          className="rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3 py-2 text-sm text-[#292824] focus:border-[#292824] focus:outline-none"
        >
          <option value="ALL">Every cup</option>
          <option value="PENDING">Needs a look</option>
          <option value="VERIFIED">Confirmed</option>
          <option value="REJECTED">Not confirmed</option>
        </select>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-[#292824] px-4 py-2 text-sm font-medium text-white hover:bg-[#292824] disabled:opacity-60"
        >
          {loading ? "Looking..." : "Find"}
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

      <div className="mt-6 border-y border-[#EAE6DE] bg-[#FFFFFF]">
        {rows.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#68665E]">
            No cups match that search yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#EAE6DE] bg-[#FBF9F5] text-xs text-[#68665E]">
                  <th className="px-4 py-3 font-medium">Chiya friend</th>
                  <th className="px-4 py-3 font-medium">Note</th>
                  <th className="px-4 py-3 font-medium">Cup</th>
                  <th className="px-4 py-3 font-medium">eSewa Ref</th>
                  <th className="px-4 py-3 font-medium">Receipt</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE6DE]">
                {rows.map((row) => (
                  <tr key={row._id} className="align-top">
                    <td className="px-4 py-3.5 font-medium text-[#292824]">
                      {row.supporterName}
                    </td>
                    <td className="max-w-xs px-4 py-3.5 text-xs text-[#292824]/80">
                      {row.message || <span className="text-[#68665E]">—</span>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[#292824]">
                      {formatNpr(row.amount)}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#292824]">
                      {row.transactionRef}
                    </td>
                    <td className="px-4 py-3.5">
                      {row.hasScreenshot ? (
                        <button
                          type="button"
                          onClick={() => setScreenshotModalId(row._id)}
                          className="inline-flex items-center gap-1 rounded border border-[#EAE6DE] bg-[#FBF9F5] px-2.5 py-1 text-xs font-medium text-[#292824] hover:border-[#A54A35]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View</span>
                        </button>
                      ) : (
                        <span className="text-xs text-[#68665E]">None</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          row.status === "VERIFIED"
                            ? "border-[#657451]/40 bg-[#657451]/10 text-[#465638]"
                            : row.status === "PENDING"
                              ? "border-amber-200 bg-amber-50 text-amber-800"
                              : "border-red-200 bg-red-50 text-red-800"
                        }`}
                      >
                        {row.status === "VERIFIED" ? "Confirmed" : row.status === "PENDING" ? "Needs a look" : "Not confirmed"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#68665E]">
                      {formatDateTimeNp(row.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      {row.status === "PENDING" ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={processingId === row._id}
                            onClick={() => handleDecision(row._id, "VERIFY")}
                            className="inline-flex items-center gap-1 rounded bg-[#292824] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#292824] disabled:opacity-60"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Confirm in eSewa</span>
                          </button>
                          <button
                            type="button"
                            disabled={processingId === row._id}
                            onClick={() => handleDecision(row._id, "REJECT")}
                            className="inline-flex items-center gap-1 rounded border border-[#EAE6DE] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Not received</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-[#68665E]">Reviewed</span>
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
          <div className="w-full max-w-lg rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-5">
            <div className="flex items-center justify-between border-b border-[#EAE6DE] pb-3">
              <h2 className="font-display text-lg font-semibold text-[#292824]">
                eSewa receipt from a chiya friend
              </h2>
              <button
                type="button"
                onClick={() => setScreenshotModalId(null)}
                className="rounded border border-[#EAE6DE] px-2.5 py-1 text-xs font-medium text-[#292824]"
              >
                Close
              </button>
            </div>
            <div className="mt-4 flex justify-center bg-[#FBF9F5] p-3 rounded-lg">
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
