"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import ShareProfileLink from "./ShareProfileLink";

export interface ProfileEditorData {
  username: string;
  displayName: string;
  headline: string;
  bio: string;
  avatarUrl: string;
  supportMessage: string;
  category: string;
  availabilityStatus: "accepting" | "busy" | "paused";
  suggestedAmounts: number[];
  socialLinks: {
    portfolio: string;
    website: string;
    github: string;
    x: string;
    youtube: string;
    instagram: string;
    linkedin: string;
  };
  showTotalReceived: boolean;
  isPublic: boolean;
}

export default function ProfileEditorClient({
  initialProfile,
  categories,
  baseUrl,
  hasSavedProfile: initiallySaved,
}: {
  initialProfile: ProfileEditorData;
  categories: readonly string[];
  baseUrl: string;
  hasSavedProfile: boolean;
}) {
  const [form, setForm] = useState<ProfileEditorData>(initialProfile);
  const [publishedUsername, setPublishedUsername] = useState(initialProfile.username);
  const [hasSavedProfile, setHasSavedProfile] = useState(initiallySaved);
  const [amountsInput, setAmountsInput] = useState(
    initialProfile.suggestedAmounts.join(", ")
  );
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    setError(null);
    setAvatarMessage(null);
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Choose a PNG, JPG, or WEBP image.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Profile photos must be 2 MB or smaller.");
      return;
    }

    setUploadingAvatar(true);
    try {
      const body = new FormData();
      body.set("avatar", file);
      const response = await fetch("/api/dashboard/profile/avatar", {
        method: "POST",
        body,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || "Unable to upload profile photo.");
        return;
      }
      setForm((current) => ({ ...current, avatarUrl: data.avatarUrl }));
      setAvatarMessage("Profile photo uploaded.");
    } catch {
      setError("Network error while uploading profile photo.");
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleAvatarRemove() {
    setError(null);
    setAvatarMessage(null);
    setUploadingAvatar(true);
    try {
      const response = await fetch("/api/dashboard/profile/avatar", { method: "DELETE" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || "Unable to remove profile photo.");
        return;
      }
      setForm((current) => ({ ...current, avatarUrl: data.avatarUrl }));
      setAvatarMessage("Profile photo removed.");
    } catch {
      setError("Network error while removing profile photo.");
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedMsg(null);

    const parsedAmounts = amountsInput
      .split(",")
      .map((s) => Number.parseInt(s.trim(), 10))
      .filter((n) => Number.isInteger(n) && n >= 10 && n <= 100000);

    if (parsedAmounts.length === 0) {
      setError("Enter 1 to 6 comma-separated NPR amounts (e.g. 100, 250, 500, 1000).");
      setSaving(false);
      return;
    }

    try {
      const response = await fetch("/api/dashboard/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          suggestedAmounts: parsedAmounts.slice(0, 6),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || "Unable to save creator profile.");
      } else {
        setSavedMsg("Profile saved and live on your public page.");
        if (typeof data.profile?.username === "string") {
          setPublishedUsername(data.profile.username);
          setHasSavedProfile(true);
        }
        if (data.profile?.suggestedAmounts) {
          setAmountsInput(data.profile.suggestedAmounts.join(", "));
        }
      }
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  }

  const shareUrl = `${baseUrl.replace(/\/+$/, "")}/creator/${publishedUsername}`;
  const shareDisabledReason = !hasSavedProfile
    ? "Save your profile before sharing your page."
    : !form.isPublic
      ? "Turn on public listing and save your profile before sharing."
      : form.username !== publishedUsername
        ? "Save your handle changes before sharing the updated link."
        : undefined;

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-6">
      <ShareProfileLink url={shareUrl} disabledReason={shareDisabledReason} />

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {savedMsg && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{savedMsg}</span>
          </div>
          <Link href={`/creator/${form.username}`} className="text-xs font-semibold underline">
            View /creator/{form.username}
          </Link>
        </div>
      )}

      <div className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6 space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Image
            src={form.avatarUrl || "/chiya-cup.svg"}
            alt={form.displayName}
            width={64}
            height={64}
            unoptimized
            className="h-16 w-16 rounded-full border border-[#EAE6DE] bg-[#FBF9F5] object-cover"
          />
          <div className="flex-1">
            <p className="text-sm font-medium text-[#292824]">Profile photo</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <label htmlFor="avatarUpload" className={`inline-flex cursor-pointer items-center rounded-full border border-[#EAE6DE] bg-white px-4 py-2 text-sm font-semibold text-[#292824] transition hover:border-[#A54A35] ${uploadingAvatar ? "pointer-events-none opacity-60" : ""}`}>
                {uploadingAvatar ? "Uploading..." : "Choose a photo"}
              </label>
              <input
                id="avatarUpload"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleAvatarUpload}
                disabled={uploadingAvatar}
                className="sr-only"
              />
              {form.avatarUrl !== "/chiya-cup.svg" && (
                <button
                  type="button"
                  onClick={handleAvatarRemove}
                  disabled={uploadingAvatar}
                  className="px-2 py-2 text-sm font-medium text-[#68665E] underline underline-offset-2 hover:text-[#292824] disabled:opacity-60"
                >
                  Remove photo
                </button>
              )}
            </div>
            <p className="mt-1.5 text-xs text-[#68665E]">PNG, JPG, or WEBP · Up to 2 MB</p>
            {avatarMessage && <p role="status" className="mt-1.5 text-xs font-medium text-emerald-800">{avatarMessage}</p>}
            <label htmlFor="avatarUrl" className="mt-3 block text-xs font-medium text-[#68665E]">
              Or use an image URL
            </label>
            <input
              id="avatarUrl"
              type="text"
              value={form.avatarUrl}
              onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
              placeholder="/chiya-cup.svg or https://..."
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="displayName" className="block text-sm font-medium text-[#292824]">
              Display name
            </label>
            <input
              id="displayName"
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="username" className="block text-sm font-medium text-[#292824]">
              Public handle
            </label>
            <div className="mt-1.5 flex rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] focus-within:border-[#292824] focus-within:bg-[#FFFFFF]">
              <span className="inline-flex items-center border-r border-[#EAE6DE] px-3 text-xs text-[#68665E]">
                /creator/
              </span>
              <input
                id="username"
                type="text"
                required
                minLength={3}
                maxLength={30}
                value={form.username}
                onChange={(e) =>
                  setForm({
                    ...form,
                    username: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                  })
                }
                className="w-full bg-transparent px-3 py-2 text-sm text-[#292824] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-[#292824]">
              Category
            </label>
            <select
              id="category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#292824] focus:border-[#292824] focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="availability" className="block text-sm font-medium text-[#292824]">
              Availability status
            </label>
            <select
              id="availability"
              value={form.availabilityStatus}
              onChange={(e) =>
                setForm({
                  ...form,
                  availabilityStatus: e.target.value as ProfileEditorData["availabilityStatus"],
                })
              }
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#292824] focus:border-[#292824] focus:outline-none"
            >
              <option value="accepting">Accepting support</option>
              <option value="busy">Heads down building (still accepting)</option>
              <option value="paused">Temporarily paused</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="headline" className="block text-sm font-medium text-[#292824]">
            Short headline
          </label>
          <input
            id="headline"
            type="text"
            maxLength={120}
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            placeholder="Building open-source Nepali developer tools"
            className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="bio" className="block text-sm font-medium text-[#292824]">
            Biography
          </label>
          <textarea
            id="bio"
            rows={4}
            maxLength={1500}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Tell visitors what you are creating and how their support helps."
            className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="supportMessage" className="block text-sm font-medium text-[#292824]">
            Custom support message
          </label>
          <input
            id="supportMessage"
            type="text"
            maxLength={300}
            value={form.supportMessage}
            onChange={(e) => setForm({ ...form, supportMessage: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="suggestedAmounts" className="block text-sm font-medium text-[#292824]">
            Suggested chiya amounts (NPR, comma-separated)
          </label>
          <input
            id="suggestedAmounts"
            type="text"
            value={amountsInput}
            onChange={(e) => setAmountsInput(e.target.value)}
            placeholder="100, 250, 500, 1000"
            className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#292824]">
          <input
            type="checkbox"
            checked={form.showTotalReceived}
            onChange={(e) => setForm({ ...form, showTotalReceived: e.target.checked })}
            className="h-4 w-4 rounded accent-[#292824]"
          />
          <span>Display total verified NPR received on my public page</span>
        </label>

        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#292824]">
          <input
            type="checkbox"
            checked={form.isPublic}
            onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
            className="h-4 w-4 rounded accent-[#292824]"
          />
          <span>List my creator page publicly in the creator directory</span>
        </label>
      </div>

      {/* Social Links */}
      <div className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6">
        <h2 className="font-display text-lg font-semibold text-[#292824]">
          Social & project links
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {(
            [
              ["portfolio", "Portfolio URL"],
              ["website", "Website URL"],
              ["github", "GitHub URL"],
              ["x", "X / Twitter URL"],
              ["youtube", "YouTube URL"],
              ["instagram", "Instagram URL"],
              ["linkedin", "LinkedIn URL"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label htmlFor={`social-${key}`} className="block text-xs font-medium text-[#68665E]">
                {label}
              </label>
              <input
                id={`social-${key}`}
                type="url"
                value={form.socialLinks[key]}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, [key]: e.target.value },
                  })
                }
                placeholder="https://..."
                className="mt-1 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3 py-2 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-[#292824] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#292824] disabled:opacity-60"
        >
          {saving ? "Saving changes..." : "Save profile"}
        </button>
      </div>
    </form>
  );
}
