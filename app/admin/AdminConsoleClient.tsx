"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { formatDateTimeNp, formatNpr } from "@/lib/format";

export interface AdminUserRow {
  _id: string;
  name: string;
  email: string;
  role: string;
  accountStatus: "active" | "disabled";
  emailVerified: boolean;
  createdAt: string;
}

export interface AdminContributionRow {
  _id: string;
  transactionRef: string;
  amount: number;
  status: string;
  supporterName: string;
  createdAt: string;
}

export interface AdminReportRow {
  _id: string;
  reporterEmail: string;
  reason: string;
  details: string;
  status: "open" | "reviewing" | "resolved" | "dismissed";
  createdAt: string;
}

export interface AdminSettingsState {
  minContributionNpr: number;
  maxContributionNpr: number;
  platformFeePercent: number;
  maintenanceMode: boolean;
  allowNewRegistrations: boolean;
}

export default function AdminConsoleClient({
  currentAdminId,
  initialUsers,
  initialContributions,
  initialReports,
  initialSettings,
}: {
  currentAdminId: string;
  initialUsers: AdminUserRow[];
  initialContributions: AdminContributionRow[];
  initialReports: AdminReportRow[];
  initialSettings: AdminSettingsState;
}) {
  const [users, setUsers] = useState(initialUsers);
  const [reports, setReports] = useState(initialReports);
  const [settings, setSettings] = useState(initialSettings);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  async function toggleUserStatus(userId: string, currentStatus: "active" | "disabled") {
    setErr(null);
    setMsg(null);
    const nextStatus = currentStatus === "active" ? "disabled" : "active";
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accountStatus: nextStatus }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErr(data.error || "Failed to update account status.");
      return;
    }
    setUsers((prev) =>
      prev.map((u) => (u._id === userId ? { ...u, accountStatus: nextStatus } : u))
    );
    setMsg(`User account updated to ${nextStatus}.`);
  }

  async function updateReportStatus(
    reportId: string,
    nextStatus: AdminReportRow["status"]
  ) {
    setErr(null);
    setMsg(null);
    const res = await fetch(`/api/admin/reports/${reportId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErr(data.error || "Failed to update report.");
      return;
    }
    setReports((prev) =>
      prev.map((r) => (r._id === reportId ? { ...r, status: nextStatus } : r))
    );
    setMsg("Report status updated.");
  }

  async function savePlatformSettings(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingSettings(true);
    setErr(null);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr(data.error || "Unable to save platform settings.");
      } else {
        setMsg("Platform settings saved.");
      }
    } finally {
      setSavingSettings(false);
    }
  }

  return (
    <div className="mt-8 space-y-8">
      {err && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{err}</span>
        </div>
      )}
      {msg && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {/* Platform Settings */}
      <section className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6">
        <h2 className="font-display text-lg font-semibold text-[#292824]">
          Platform settings
        </h2>
        <form onSubmit={savePlatformSettings} className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="minNpr" className="block text-xs font-medium text-[#68665E]">
              Minimum contribution (NPR)
            </label>
            <input
              id="minNpr"
              type="number"
              min={10}
              max={1000}
              value={settings.minContributionNpr}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  minContributionNpr: Number(e.target.value),
                })
              }
              className="mt-1 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="maxNpr" className="block text-xs font-medium text-[#68665E]">
              Maximum contribution (NPR)
            </label>
            <input
              id="maxNpr"
              type="number"
              min={100}
              max={500000}
              value={settings.maxContributionNpr}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  maxContributionNpr: Number(e.target.value),
                })
              }
              className="mt-1 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="feePct" className="block text-xs font-medium text-[#68665E]">
              Platform fee (%)
            </label>
            <input
              id="feePct"
              type="number"
              step="0.5"
              min={0}
              max={25}
              value={settings.platformFeePercent}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  platformFeePercent: Number(e.target.value),
                })
              }
              className="mt-1 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 sm:col-span-3">
            <label className="flex items-center gap-2 text-sm text-[#292824]">
              <input
                type="checkbox"
                checked={settings.allowNewRegistrations}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    allowNewRegistrations: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-[#292824]"
              />
              <span>Allow new registrations</span>
            </label>

            <label className="flex items-center gap-2 text-sm text-[#292824]">
              <input
                type="checkbox"
                checked={settings.maintenanceMode}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    maintenanceMode: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-[#292824]"
              />
              <span>Pause payments (maintenance mode)</span>
            </label>

            <button
              type="submit"
              disabled={savingSettings}
              className="ml-auto rounded-lg bg-[#292824] px-4 py-2 text-sm font-medium text-white hover:bg-[#292824] disabled:opacity-60"
            >
              {savingSettings ? "Saving..." : "Save settings"}
            </button>
          </div>
        </form>
      </section>

      {/* Registered Users */}
      <section className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6">
        <h2 className="font-display text-lg font-semibold text-[#292824]">
          Registered users
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#EAE6DE] text-xs text-[#68665E]">
                <th className="py-2.5 pr-4">User</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 pr-4">Joined</th>
                <th className="py-2.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE6DE]">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="py-3 pr-4">
                    <p className="font-medium text-[#292824]">{u.name}</p>
                    <p className="text-xs text-[#68665E]">{u.email}</p>
                  </td>
                  <td className="py-3 pr-4 text-xs uppercase text-[#68665E]">
                    {u.role}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        u.accountStatus === "active"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-red-200 bg-red-50 text-red-800"
                      }`}
                    >
                      {u.accountStatus}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-xs text-[#68665E]">
                    {formatDateTimeNp(u.createdAt)}
                  </td>
                  <td className="py-3">
                    {u._id !== currentAdminId && (
                      <button
                        type="button"
                        onClick={() => toggleUserStatus(u._id, u.accountStatus)}
                        className="rounded-lg border border-[#EAE6DE] px-3 py-1 text-xs font-medium text-[#292824] hover:border-[#A54A35]"
                      >
                        {u.accountStatus === "active" ? "Disable" : "Enable"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Platform Contributions */}
      <section className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6">
        <h2 className="font-display text-lg font-semibold text-[#292824]">
          eSewa donation monitor
        </h2>
        {initialContributions.length === 0 ? (
          <p className="mt-4 text-sm text-[#68665E]">No donations recorded yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#EAE6DE] text-xs text-[#68665E]">
                  <th className="py-2.5 pr-4">eSewa Reference</th>
                  <th className="py-2.5 pr-4">Supporter</th>
                  <th className="py-2.5 pr-4">Amount</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE6DE]">
                {initialContributions.map((c) => (
                  <tr key={c._id}>
                    <td className="py-3 pr-4 font-mono text-xs text-[#292824]">
                      {c.transactionRef}
                    </td>
                    <td className="py-3 pr-4 text-sm text-[#292824]">
                      {c.supporterName}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-[#292824]">
                      {formatNpr(c.amount)}
                    </td>
                    <td className="py-3 pr-4 text-xs font-medium text-[#292824]">
                      {c.status}
                    </td>
                    <td className="py-3 text-xs text-[#68665E]">
                      {formatDateTimeNp(c.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Abuse Reports */}
      <section className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6">
        <h2 className="font-display text-lg font-semibold text-[#292824]">
          Abuse & safety reports
        </h2>
        {reports.length === 0 ? (
          <p className="mt-4 text-sm text-[#68665E]">No reports submitted.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {reports.map((report) => (
              <li
                key={report._id}
                className="rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] p-4 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-[#292824]">{report.reason}</p>
                  <select
                    value={report.status}
                    onChange={(e) =>
                      updateReportStatus(
                        report._id,
                        e.target.value as AdminReportRow["status"]
                      )
                    }
                    aria-label="Update report status"
                    className="rounded border border-[#EAE6DE] bg-[#FFFFFF] px-2.5 py-1 text-xs"
                  >
                    <option value="open">Open</option>
                    <option value="reviewing">Reviewing</option>
                    <option value="resolved">Resolved</option>
                    <option value="dismissed">Dismissed</option>
                  </select>
                </div>
                <p className="mt-1.5 text-xs text-[#292824]/80">{report.details}</p>
                <p className="mt-2 text-xs text-[#68665E]">
                  Reporter: {report.reporterEmail} · {formatDateTimeNp(report.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
