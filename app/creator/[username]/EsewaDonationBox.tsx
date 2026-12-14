"use client";

import { AlertCircle, Check, CheckCircle2, CupSoda, Copy, Upload } from "lucide-react";
import { useMemo, useState } from "react";
import { formatNpr } from "@/lib/format";

interface Props {
  creatorUsername: string;
  creatorDisplayName: string;
  projectSlug?: string;
  projectTitle?: string;
  availabilityStatus: "accepting" | "busy" | "paused";
  suggestedAmounts: number[];
  esewaReady: boolean;
  qrImageUrl: string | null;
  esewaPhone: string;
  accountHolderName: string;
  minContributionNpr: number;
  maxContributionNpr: number;
  defaultSupporterName?: string;
}

export default function EsewaDonationBox({
  creatorUsername,
  creatorDisplayName,
  projectSlug,
  projectTitle,
  availabilityStatus,
  suggestedAmounts,
  esewaReady,
  qrImageUrl,
  esewaPhone,
  accountHolderName,
  minContributionNpr,
  maxContributionNpr,
  defaultSupporterName = "",
}: Props) {
  const presets = useMemo(
    () => (suggestedAmounts.length > 0 ? suggestedAmounts : [50, 100, 200, 500]),
    [suggestedAmounts]
  );

  const [selectedPreset, setSelectedPreset] = useState<number | "custom">(
    presets[1] ?? presets[0] ?? 100
  );
  const [customAmount, setCustomAmount] = useState("");
  const [copied, setCopied] = useState(false);

  const [supporterName, setSupporterName] = useState(defaultSupporterName);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [transactionRef, setTransactionRef] = useState("");
  const [message, setMessage] = useState("");
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const effectiveAmount =
    selectedPreset === "custom"
      ? Number.parseInt(customAmount || "0", 10)
      : selectedPreset;

  const isPaused = availabilityStatus === "paused";

  async function handleCopyPhone() {
    if (!esewaPhone) return;
    try {
      await navigator.clipboard.writeText(esewaPhone);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback not needed; user can still select text
    }
  }

  function handleScreenshotChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setError(null);
    if (!file) {
      setScreenshotFile(null);
      return;
    }
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Screenshot must be PNG, JPG, or WEBP.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Screenshot must be 2 MB or smaller.");
      return;
    }
    setScreenshotFile(file);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!Number.isInteger(effectiveAmount) || effectiveAmount < minContributionNpr) {
      setError(`Minimum donation is ${formatNpr(minContributionNpr)}.`);
      return;
    }
    if (effectiveAmount > maxContributionNpr) {
      setError(`Maximum single donation is ${formatNpr(maxContributionNpr)}.`);
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.set("creatorUsername", creatorUsername);
      if (projectSlug) formData.set("projectSlug", projectSlug);
      formData.set("supporterName", supporterName.trim());
      formData.set("isAnonymous", String(isAnonymous));
      formData.set("amount", String(effectiveAmount));
      formData.set("transactionRef", transactionRef.trim().toUpperCase());
      formData.set("message", message.trim());
      if (screenshotFile) {
        formData.set("screenshot", screenshotFile);
      }

      const res = await fetch("/api/donations", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to submit donation confirmation.");
        setSubmitting(false);
        return;
      }

      setSubmittedRef(data.donation?.transactionRef ?? transactionRef.trim().toUpperCase());
      setTransactionRef("");
      setMessage("");
      setScreenshotFile(null);
    } catch {
      setError("Network error while submitting confirmation.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-xl border border-[#E9E3DC] bg-white p-6 sm:p-7">
      <div className="flex items-center justify-between border-b border-[#E9E3DC] pb-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#29231F]">
            {projectTitle
              ? `Support "${projectTitle}"`
              : `Support ${creatorDisplayName}`}
          </h2>
          <p className="mt-1 text-xs text-[#81766E]">
            Direct person-to-person support via eSewa QR (NPR)
          </p>
        </div>
        <CupSoda className="h-5 w-5 text-[#A67C5B]" strokeWidth={1.75} />
      </div>

      {isPaused ? (
        <div className="mt-5 rounded-lg border border-[#E9E3DC] bg-[#FAF8F4] p-4 text-sm text-[#81766E]">
          {creatorDisplayName} has temporarily paused accepting new donations.
        </div>
      ) : !esewaReady || !qrImageUrl ? (
        <div className="mt-5 rounded-lg border border-[#E9E3DC] bg-[#FAF8F4] p-4 text-sm text-[#81766E]">
          {creatorDisplayName} has not completed their personal eSewa QR setup
          yet.
        </div>
      ) : (
        <div className="mt-5 space-y-6">
          {/* Step 1: Select amount */}
          <div>
            <span className="block text-sm font-medium text-[#29231F]">
              1. Choose donation amount
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {presets.map((amount) => {
                const active = selectedPreset === amount;
                return (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => {
                      setSelectedPreset(amount);
                      setError(null);
                    }}
                    className={`rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors ${
                      active
                        ? "border-[#563B2E] bg-[#563B2E] text-white"
                        : "border-[#E9E3DC] bg-[#FAF8F4] text-[#29231F] hover:border-[#A67C5B]"
                    }`}
                  >
                    {formatNpr(amount)}
                  </button>
                );
              })}
            </div>

            <div className="mt-2.5">
              <button
                type="button"
                onClick={() => setSelectedPreset("custom")}
                className={`text-xs font-medium underline-offset-4 hover:underline ${
                  selectedPreset === "custom" ? "text-[#563B2E]" : "text-[#81766E]"
                }`}
              >
                Or enter a custom NPR amount
              </button>

              {selectedPreset === "custom" && (
                <div className="mt-2 flex items-center rounded-lg border border-[#E9E3DC] bg-[#FAF8F4] focus-within:border-[#563B2E] focus-within:bg-white">
                  <span className="border-r border-[#E9E3DC] px-3 py-2 text-xs font-semibold text-[#81766E]">
                    NPR
                  </span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={minContributionNpr}
                    max={maxContributionNpr}
                    step={1}
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    placeholder={`${minContributionNpr} – ${maxContributionNpr}`}
                    aria-label="Custom NPR donation amount"
                    className="w-full bg-transparent px-3 py-2 text-sm text-[#29231F] focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Scan eSewa QR */}
          <div className="rounded-xl border border-[#E9E3DC] bg-[#FAF8F4] p-4">
            <p className="text-sm font-medium text-[#29231F]">
              2. Scan eSewa QR &amp; send{" "}
              <span className="font-semibold text-[#563B2E]">
                {Number.isInteger(effectiveAmount) && effectiveAmount > 0
                  ? formatNpr(effectiveAmount)
                  : "your chosen amount"}
              </span>
            </p>

            <div className="mt-4 flex flex-col items-center rounded-lg border border-[#E9E3DC] bg-white p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrImageUrl}
                alt={`${creatorDisplayName} eSewa QR code`}
                className="h-52 w-52 rounded object-contain"
              />
              <p className="mt-3 text-sm font-semibold text-[#29231F]">
                {accountHolderName}
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#563B2E]">
                  {esewaPhone}
                </span>
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="inline-flex items-center gap-1 rounded border border-[#E9E3DC] bg-[#FAF8F4] px-2.5 py-1 text-xs font-medium text-[#29231F] hover:border-[#A67C5B]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy number</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <ol className="mt-3.5 list-decimal space-y-1 pl-4 text-xs leading-relaxed text-[#81766E]">
              <li>Open the eSewa app on your phone and scan the QR code above.</li>
              <li>
                Verify the recipient name (<strong>{accountHolderName}</strong>) and
                number (<strong>{esewaPhone}</strong>).
              </li>
              <li>
                Enter{" "}
                <strong>
                  {Number.isInteger(effectiveAmount) && effectiveAmount > 0
                    ? formatNpr(effectiveAmount)
                    : "your selected amount"}
                </strong>{" "}
                and complete the payment in eSewa.
              </li>
              <li>
                Return here and submit your eSewa transaction ID below so the
                creator can verify your donation.
              </li>
            </ol>
          </div>

          {/* Step 3: Confirmation form */}
          <form onSubmit={handleSubmit} className="space-y-4 border-t border-[#E9E3DC] pt-5">
            <h3 className="text-sm font-medium text-[#29231F]">
              3. Submit payment confirmation
            </h3>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {submittedRef && (
              <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-medium">Confirmation submitted (PENDING)</p>
                  <p className="mt-0.5 text-xs">
                    Reference <span className="font-mono">{submittedRef}</span>{" "}
                    has been sent to {creatorDisplayName}. It will appear in
                    verified totals once {creatorDisplayName} confirms receipt in
                    eSewa.
                  </p>
                </div>
              </div>
            )}

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="supporter-name" className="block text-xs font-medium text-[#29231F]">
                  Your name (optional)
                </label>
                <input
                  id="supporter-name"
                  type="text"
                  maxLength={80}
                  disabled={isAnonymous}
                  value={isAnonymous ? "" : supporterName}
                  onChange={(e) => setSupporterName(e.target.value)}
                  placeholder="Sita Sharma"
                  className="mt-1 w-full rounded-lg border border-[#E9E3DC] bg-[#FAF8F4] px-3 py-2 text-sm text-[#29231F] disabled:opacity-50 focus:border-[#563B2E] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="tx-ref" className="block text-xs font-medium text-[#29231F]">
                  eSewa transaction ID / ref *
                </label>
                <input
                  id="tx-ref"
                  type="text"
                  required
                  minLength={4}
                  maxLength={64}
                  value={transactionRef}
                  onChange={(e) =>
                    setTransactionRef(
                      e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "")
                    )
                  }
                  placeholder="e.g. 007ABCD"
                  className="mt-1 w-full rounded-lg border border-[#E9E3DC] bg-[#FAF8F4] px-3 py-2 font-mono text-sm text-[#29231F] focus:border-[#563B2E] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-[#29231F]">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="h-4 w-4 rounded accent-[#563B2E]"
              />
              <span>Donate anonymously</span>
            </label>

            <div>
              <label htmlFor="supporter-msg" className="block text-xs font-medium text-[#29231F]">
                Note for {creatorDisplayName} (optional)
              </label>
              <textarea
                id="supporter-msg"
                rows={2}
                maxLength={500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Keep building!"
                className="mt-1 w-full rounded-lg border border-[#E9E3DC] bg-[#FAF8F4] px-3 py-2 text-sm text-[#29231F] focus:border-[#563B2E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#29231F]">
                Payment screenshot (optional, PNG/JPG/WEBP up to 2 MB)
              </label>
              <label className="mt-1.5 flex cursor-pointer items-center justify-between rounded-lg border border-dashed border-[#E9E3DC] bg-[#FAF8F4] px-3.5 py-2.5 text-xs text-[#81766E] hover:border-[#A67C5B]">
                <span className="truncate">
                  {screenshotFile
                    ? screenshotFile.name
                    : "Attach eSewa receipt screenshot"}
                </span>
                <Upload className="h-4 w-4 shrink-0 text-[#563B2E]" />
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleScreenshotChange}
                  className="sr-only"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#563B2E] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#462F24] disabled:opacity-60"
            >
              {submitting
                ? "Submitting confirmation..."
                : `Submit ${
                    Number.isInteger(effectiveAmount) && effectiveAmount > 0
                      ? formatNpr(effectiveAmount)
                      : ""
                  } confirmation`}
            </button>

            <p className="text-center text-[11px] leading-relaxed text-[#81766E]">
              GetMeChiya does not automatically verify personal eSewa transfers. The
              creator confirms receipt directly in their dashboard.
            </p>
          </form>
        </div>
      )}
    </div>
  );
}
