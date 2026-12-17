"use client";

import { AlertCircle, CheckCircle2, QrCode, Trash2, Upload } from "lucide-react";
import { useState } from "react";

export interface EsewaConfigState {
  qrImageKey: string | null;
  qrImageUrl: string | null;
  esewaPhone: string;
  accountHolderName: string;
  isEnabled: boolean;
  isReady: boolean;
}

export default function PaymentsSettingsClient({
  initialConfig,
  emailVerified,
}: {
  initialConfig: EsewaConfigState;
  emailVerified: boolean;
}) {
  const [config, setConfig] = useState<EsewaConfigState>(initialConfig);
  const [esewaPhone, setEsewaPhone] = useState(initialConfig.esewaPhone);
  const [accountHolderName, setAccountHolderName] = useState(
    initialConfig.accountHolderName
  );
  const [isEnabled, setIsEnabled] = useState(initialConfig.isEnabled);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    initialConfig.qrImageUrl
  );
  const [removeQr, setRemoveQr] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setError(null);
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Only PNG, JPG, and WEBP images are allowed for your eSewa QR code.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("QR image must be 2 MB or smaller.");
      return;
    }

    setSelectedFile(file);
    setRemoveQr(false);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleRemoveQr() {
    setSelectedFile(null);
    setPreviewUrl(null);
    setRemoveQr(true);
    setIsEnabled(false);
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedMsg(null);

    try {
      const formData = new FormData();
      formData.set("esewaPhone", esewaPhone.trim());
      formData.set("accountHolderName", accountHolderName.trim());
      formData.set("isEnabled", String(isEnabled));
      formData.set("removeQr", String(removeQr));
      if (selectedFile) {
        formData.set("qrFile", selectedFile);
      }

      const res = await fetch("/api/dashboard/esewa", {
        method: "PUT",
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to save eSewa settings.");
      } else {
        setConfig(data.esewaConfig);
        setPreviewUrl(data.esewaConfig.qrImageUrl);
        setSelectedFile(null);
        setRemoveQr(false);
        setSavedMsg("eSewa QR settings saved.");
      }
    } catch {
      setError("Network error while saving eSewa settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="mt-6 space-y-6">
      {!emailVerified && (
        <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Verify your email address before putting your QR on the counter.
        </div>
      )}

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
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE6DE] pb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#292824]">
              eSewa QR at your counter
            </h2>
            <p className="mt-1 text-xs text-[#68665E]">
              Chiya friends scan your personal eSewa QR and pay you directly—no
              merchant account or PAN required.
            </p>
          </div>
          <span
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              config.isReady
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-amber-200 bg-amber-50 text-amber-800"
            }`}
          >
            {config.isReady ? "Active on profile" : "Setup incomplete"}
          </span>
        </div>

        {/* QR Upload + Preview */}
        <div className="grid gap-6 sm:grid-cols-[200px_1fr] sm:items-start">
          <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-[#EAE6DE] bg-[#FBF9F5] p-4">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Your eSewa QR code preview"
                className="h-40 w-40 rounded-lg border border-[#EAE6DE] bg-[#FFFFFF] object-contain"
              />
            ) : (
              <div className="flex h-40 w-40 flex-col items-center justify-center text-center text-xs text-[#68665E]">
                <QrCode className="mb-2 h-8 w-8 text-[#A54A35]" strokeWidth={1.5} />
                <span>No QR uploaded</span>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium text-[#292824]">
              Upload your eSewa QR image
            </p>
            <p className="text-xs leading-relaxed text-[#68665E]">
              Open your eSewa app &rarr; My QR &rarr; Save QR image, then upload
              it here. Accepted formats: PNG, JPG, WEBP (max 2 MB).
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-4 py-2 text-xs font-medium text-[#292824] hover:border-[#A54A35]">
                <Upload className="h-3.5 w-3.5" />
                <span>{previewUrl ? "Replace QR image" : "Choose QR image"}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>

              {previewUrl && (
                <button
                  type="button"
                  onClick={handleRemoveQr}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE6DE] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove QR</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Account details */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="esewaHolder" className="block text-sm font-medium text-[#292824]">
              eSewa account holder name
            </label>
            <input
              id="esewaHolder"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={accountHolderName}
              onChange={(e) => setAccountHolderName(e.target.value)}
              placeholder="Pushkar Adhikari"
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="esewaPhone" className="block text-sm font-medium text-[#292824]">
              eSewa registered phone number
            </label>
            <input
              id="esewaPhone"
              type="tel"
              required
              pattern="(98|97)[0-9]{8}"
              maxLength={10}
              value={esewaPhone}
              onChange={(e) =>
                setEsewaPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
              }
              placeholder="98XXXXXXXX"
              className="mt-1.5 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2.5 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
            />
            <p className="mt-1 text-xs text-[#68665E]">
              10-digit Nepal mobile number starting with 98 or 97.
            </p>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-sm text-[#292824]">
          <input
            type="checkbox"
            checked={isEnabled}
            onChange={(e) => setIsEnabled(e.target.checked)}
            className="h-4 w-4 rounded accent-[#292824]"
          />
          <span>Show my eSewa QR on the public tea-shop page</span>
        </label>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving || !emailVerified}
          className="rounded-lg bg-[#292824] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#292824] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save eSewa settings"}
        </button>
      </div>
    </form>
  );
}
