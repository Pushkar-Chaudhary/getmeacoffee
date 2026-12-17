"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import { signOut } from "next-auth/react";
import { useState } from "react";

export interface AccountSettingsInitial {
  name: string;
  email: string;
  username: string;
  emailVerified: boolean;
  hasPassword: boolean;
  emailOnContribution: boolean;
  marketingEmails: boolean;
}

export default function AccountSettingsClient({
  initial,
}: {
  initial: AccountSettingsInitial;
}) {
  const [name, setName] = useState(initial.name);
  const [email, setEmail] = useState(initial.email);
  const [username, setUsername] = useState(initial.username);
  const [emailOnContribution, setEmailOnContribution] = useState(
    initial.emailOnContribution
  );
  const [marketingEmails, setMarketingEmails] = useState(initial.marketingEmails);

  const [savingAccount, setSavingAccount] = useState(false);
  const [accountMsg, setAccountMsg] = useState<string | null>(null);
  const [accountErr, setAccountErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);
  const [passwordErr, setPasswordErr] = useState<string | null>(null);

  async function handleAccountSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingAccount(true);
    setAccountMsg(null);
    setAccountErr(null);

    try {
      const res = await fetch("/api/dashboard/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email: email.trim().toLowerCase(),
          username: username.trim().toLowerCase(),
          emailOnContribution,
          marketingEmails,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAccountErr(data.error || "Unable to update account settings.");
      } else {
        setAccountMsg(data.message || "Account settings saved.");
      }
    } catch {
      setAccountErr("Network error while saving settings.");
    } finally {
      setSavingAccount(false);
    }
  }

  async function handlePasswordSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingPassword(true);
    setPasswordMsg(null);
    setPasswordErr(null);

    try {
      const res = await fetch("/api/dashboard/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: initial.hasPassword ? currentPassword : undefined,
          newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPasswordErr(data.error || "Unable to update password.");
      } else {
        setPasswordMsg(data.message || "Password updated.");
        setCurrentPassword("");
        setNewPassword("");
        setTimeout(() => {
          signOut({ callbackUrl: "/login" });
        }, 1200);
      }
    } catch {
      setPasswordErr("Network error while updating password.");
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="mt-6 space-y-8">
      {/* General account */}
      <form
        onSubmit={handleAccountSave}
        className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#292824]">
            Account & preferences
          </h2>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
              initial.emailVerified
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-amber-200 bg-amber-50 text-amber-800"
            }`}
          >
            {initial.emailVerified ? "Email verified" : "Unverified email"}
          </span>
        </div>

        {accountErr && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{accountErr}</span>
          </div>
        )}
        {accountMsg && (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{accountMsg}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="acc-name" className="block text-sm font-medium text-[#292824]">
              Full name
            </label>
            <input
              id="acc-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="acc-username" className="block text-sm font-medium text-[#292824]">
              Creator handle
            </label>
            <input
              id="acc-username"
              type="text"
              required
              minLength={3}
              maxLength={30}
              value={username}
              onChange={(e) =>
                setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
              }
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="acc-email" className="block text-sm font-medium text-[#292824]">
            Email address
          </label>
          <input
            id="acc-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>

        <div className="space-y-2.5 pt-1">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#292824]">
            <input
              type="checkbox"
              checked={emailOnContribution}
              onChange={(e) => setEmailOnContribution(e.target.checked)}
              className="h-4 w-4 rounded accent-[#292824]"
            />
            <span>Notify me when I receive a verified contribution</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#292824]">
            <input
              type="checkbox"
              checked={marketingEmails}
              onChange={(e) => setMarketingEmails(e.target.checked)}
              className="h-4 w-4 rounded accent-[#292824]"
            />
            <span>Receive occasional Nepal creator platform updates</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={savingAccount}
          className="rounded-lg bg-[#292824] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#292824] disabled:opacity-60"
        >
          {savingAccount ? "Saving..." : "Save account settings"}
        </button>
      </form>

      {/* Password */}
      <form
        onSubmit={handlePasswordSave}
        className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-semibold text-[#292824]">
          {initial.hasPassword ? "Change password" : "Set an account password"}
        </h2>
        <p className="text-xs text-[#68665E]">
          Updating your password invalidates active sessions on other devices.
        </p>

        {passwordErr && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{passwordErr}</span>
          </div>
        )}
        {passwordMsg && (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{passwordMsg}</span>
          </div>
        )}

        {initial.hasPassword && (
          <div>
            <label htmlFor="curr-pw" className="block text-sm font-medium text-[#292824]">
              Current password
            </label>
            <input
              id="curr-pw"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>
        )}

        <div>
          <label htmlFor="new-pw" className="block text-sm font-medium text-[#292824]">
            New password
          </label>
          <input
            id="new-pw"
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={savingPassword}
          className="rounded-lg border border-[#292824] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#292824] hover:bg-[#292824] hover:text-white disabled:opacity-60"
        >
          {savingPassword ? "Updating..." : "Update password"}
        </button>
      </form>
    </div>
  );
}
