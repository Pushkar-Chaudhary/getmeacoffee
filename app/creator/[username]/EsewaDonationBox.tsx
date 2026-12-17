"use client";

import { AlertCircle, Check, CupSoda, Copy, Upload } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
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

interface TrackedContribution {
  id: string;
  statusToken: string;
  amount: number;
}

type PaymentState = "idle" | "pending" | "verified" | "rejected" | "checking";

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
  const [copyFailed, setCopyFailed] = useState(false);

  const [supporterName, setSupporterName] = useState(defaultSupporterName);
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [transactionRef, setTransactionRef] = useState("");
  const [message, setMessage] = useState("");
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [trackedContribution, setTrackedContribution] = useState<TrackedContribution | null>(null);
  const [paymentState, setPaymentState] = useState<PaymentState>("idle");
  const [showThankYouAnimation, setShowThankYouAnimation] = useState(false);
  const trackingKey = `getmechiya:pending:${creatorUsername}:${projectSlug ?? "tip"}`;

  const effectiveAmount =
    selectedPreset === "custom"
      ? Number.parseInt(customAmount || "0", 10)
      : selectedPreset;

  const isPaused = availabilityStatus === "paused";

  useEffect(() => {
    let restoreTimer: ReturnType<typeof setTimeout> | undefined;
    try {
      const raw = sessionStorage.getItem(trackingKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as TrackedContribution;
      if (
        typeof saved.id === "string" &&
        typeof saved.statusToken === "string" &&
        Number.isInteger(saved.amount)
      ) {
        restoreTimer = setTimeout(() => {
          setTrackedContribution(saved);
          setPaymentState("pending");
        }, 0);
      }
    } catch {
      try { sessionStorage.removeItem(trackingKey); } catch { /* storage may be disabled */ }
    }
    return () => {
      if (restoreTimer) clearTimeout(restoreTimer);
    };
  }, [trackingKey]);

  useEffect(() => {
    if (!trackedContribution) return;
    const contributionToTrack = trackedContribution;
    let cancelled = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function checkStatus() {
      try {
        const response = await fetch(
          `/api/donations/${contributionToTrack.id}/status`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ statusToken: contributionToTrack.statusToken }),
            cache: "no-store",
          }
        );
        if (cancelled) return;
        if (response.ok) {
          const result = (await response.json()) as { status?: string };
          if (result.status === "VERIFIED") {
            setPaymentState("verified");
            const seenKey = `getmechiya:thanked:${contributionToTrack.id}`;
            let alreadyCelebrated = false;
            try {
              alreadyCelebrated = sessionStorage.getItem(seenKey) === "yes";
            } catch {
              // Continue with the second browser storage guard.
            }
            try {
              alreadyCelebrated ||= localStorage.getItem(seenKey) === "yes";
            } catch {
              // The in-memory guard still prevents repeats during this visit.
            }
            if (!alreadyCelebrated) {
              try { sessionStorage.setItem(seenKey, "yes"); } catch { /* optional guard */ }
              try { localStorage.setItem(seenKey, "yes"); } catch { /* optional guard */ }
            }
            try {
              sessionStorage.removeItem(trackingKey);
            } catch {
              // The verified state is still shown for this visit.
            }
            setShowThankYouAnimation(!alreadyCelebrated);
            return;
          }
          if (result.status === "REJECTED") {
            setPaymentState("rejected");
            try {
              sessionStorage.removeItem(trackingKey);
            } catch {
              // Storage can be disabled; the rejected state still displays.
            }
            return;
          }
        }
      } catch {
        // Keep the confirmation pending through temporary network failures.
      }

      attempts += 1;
      if (!cancelled) {
        if (attempts < 120) {
          setPaymentState("pending");
          timer = setTimeout(checkStatus, 5000);
        } else {
          setPaymentState("checking");
        }
      }
    }

    void checkStatus();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [trackedContribution, trackingKey]);

  async function handleCopyPhone() {
    if (!esewaPhone) return;
    let copySucceeded = false;
    try {
      await navigator.clipboard.writeText(esewaPhone);
      copySucceeded = true;
    } catch {
      try {
        const input = document.createElement("textarea");
        input.value = esewaPhone;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        copySucceeded = document.execCommand("copy");
        input.remove();
      } catch {
        copySucceeded = false;
      }
    }

    setCopied(copySucceeded);
    setCopyFailed(!copySucceeded);
    setTimeout(() => {
      setCopied(false);
      setCopyFailed(false);
    }, 2500);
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

      const newContribution: TrackedContribution = {
        id: data.donation?.id,
        statusToken: data.donation?.statusToken,
        amount: data.donation?.amount ?? effectiveAmount,
      };
      if (newContribution.id && newContribution.statusToken) {
        try {
          sessionStorage.setItem(trackingKey, JSON.stringify(newContribution));
        } catch {
          // Status can still be checked during this visit if storage is unavailable.
        }
        setTrackedContribution(newContribution);
        setPaymentState("pending");
      }
      setSubmittedRef(data.donation?.transactionRef ?? transactionRef.trim().toUpperCase());
      setTransactionRef("");
      setMessage("");
      setScreenshotFile(null);
      setPaymentCompleted(false);
    } catch {
      setError("Network error while submitting confirmation.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6 sm:p-7">
      <div className="flex items-center justify-between border-b border-[#EAE6DE] pb-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#292824]">
            {projectTitle
              ? `A cup for “${projectTitle}”`
              : `Buy ${creatorDisplayName} a cup of chiya`}
          </h2>
          <p className="mt-1 text-xs text-[#68665E]">
            A little chai love, sent directly through eSewa.
          </p>
        </div>
        <CupSoda className="h-5 w-5 text-[#A54A35]" strokeWidth={1.75} />
      </div>

      {isPaused ? (
        <div className="mt-5 rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] p-4 text-sm text-[#68665E]">
          {creatorDisplayName} has put the kettle down for a little while.
        </div>
      ) : !esewaReady || !qrImageUrl ? (
        <div className="mt-5 rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] p-4 text-sm text-[#68665E]">
          {creatorDisplayName} has not completed their personal eSewa QR setup
          yet.
        </div>
      ) : (
        <div className="mt-5 space-y-6">
          {/* Step 1: Select amount */}
          <div>
            <span className="block text-sm font-medium text-[#292824]">
              1. Choose your cup size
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
                      setPaymentCompleted(false);
                      setError(null);
                    }}
                    className={`rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors ${
                      active
                        ? "border-[#292824] bg-[#292824] text-white"
                        : "border-[#EAE6DE] bg-[#FBF9F5] text-[#292824] hover:border-[#A54A35]"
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
                onClick={() => {
                  setSelectedPreset("custom");
                  setPaymentCompleted(false);
                }}
                className={`text-xs font-medium underline-offset-4 hover:underline ${
                  selectedPreset === "custom" ? "text-[#292824]" : "text-[#68665E]"
                }`}
              >
                Or choose another amount
              </button>

              {selectedPreset === "custom" && (
                <div className="mt-2 flex items-center rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] focus-within:border-[#292824] focus-within:bg-[#FFFFFF]">
                  <span className="border-r border-[#EAE6DE] px-3 py-2 text-xs font-semibold text-[#68665E]">
                    NPR
                  </span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={minContributionNpr}
                    max={maxContributionNpr}
                    step={1}
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value);
                      setPaymentCompleted(false);
                    }}
                    placeholder={`${minContributionNpr} – ${maxContributionNpr}`}
                    aria-label="Custom amount in Nepali rupees"
                    className="w-full bg-transparent px-3 py-2 text-sm text-[#292824] focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Scan eSewa QR */}
          <div className="rounded-md border border-[#EAE6DE] bg-[#FBF9F5] p-4">
            <p className="text-sm font-medium text-[#292824]">
              2. Scan the QR and send{" "}
              <span className="font-semibold text-[#292824]">
                {Number.isInteger(effectiveAmount) && effectiveAmount > 0
                  ? formatNpr(effectiveAmount)
                  : "your chosen amount"}
              </span>
            </p>

            <div className="mt-4 flex flex-col items-center rounded-lg border border-[#EAE6DE] bg-[#FFFFFF] p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrImageUrl}
                alt={`${creatorDisplayName} personal eSewa QR code`}
                className="h-56 w-56 max-w-full object-contain sm:h-64 sm:w-64"
              />
              <p className="mt-3 text-sm font-semibold text-[#292824]">
                {accountHolderName}
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="font-mono text-sm text-[#292824]">
                  {esewaPhone}
                </span>
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  aria-live="polite"
                  className="inline-flex items-center gap-1 rounded border border-[#EAE6DE] bg-[#FBF9F5] px-2.5 py-1 text-xs font-medium text-[#292824] hover:border-[#A54A35]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{copyFailed ? "Select number to copy" : "Copy number"}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <ol className="mt-3.5 list-decimal space-y-1 pl-4 text-xs leading-relaxed text-[#68665E]">
              <li>Open eSewa and scan the QR code above.</li>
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
                Come back here with your eSewa transaction ID so {creatorDisplayName} can
                confirm your cup arrived.
              </li>
            </ol>
          </div>

          {/* Step 3: Confirmation form */}
          <form onSubmit={handleSubmit} className="space-y-4 border-t border-[#EAE6DE] pt-5">
            <h3 className="text-sm font-medium text-[#292824]">
              3. Leave a note for the tea shop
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

            {paymentState === "pending" && trackedContribution && (
              <p role="status" aria-live="polite" className="border-y border-[#EAE6DE] py-3 text-sm leading-6 text-[#68665E]">
                {submittedRef ? <>Reference <span className="font-mono text-[#292824]">{submittedRef}</span> is with {creatorDisplayName} for confirmation.</> : <>Your chiya reference is awaiting a check from {creatorDisplayName}.</>} We’ll keep checking while you’re here.
              </p>
            )}
            {paymentState === "checking" && (
              <p role="status" className="border-y border-[#EAE6DE] py-3 text-sm leading-6 text-[#68665E]">
                Still waiting for {creatorDisplayName} to confirm. You can leave this page and return later; nothing is marked complete until they verify it.
              </p>
            )}
            {paymentState === "rejected" && (
              <p role="status" className="border-y border-[#EAE6DE] py-3 text-sm leading-6 text-[#292824]">
                {creatorDisplayName} couldn’t confirm this reference. Please check your eSewa receipt and contact them if something looks wrong.
              </p>
            )}
            {paymentState === "verified" && (
              showThankYouAnimation ? (
                <ChiyaThankYou amount={trackedContribution?.amount ?? effectiveAmount} />
              ) : (
                <p role="status" className="border-y border-[#EAE6DE] py-3 text-sm leading-6 text-[#292824]">
                  Dhanyabad for sharing {formatNpr(trackedContribution?.amount ?? effectiveAmount)} of chiya love. This cup was already celebrated.
                </p>
              )
            )}

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="supporter-name" className="block text-xs font-medium text-[#292824]">
                  Name for the note (optional)
                </label>
                <input
                  id="supporter-name"
                  type="text"
                  maxLength={80}
                  disabled={isAnonymous}
                  value={isAnonymous ? "" : supporterName}
                  onChange={(e) => setSupporterName(e.target.value)}
                  placeholder="Sita Sharma"
                  className="mt-1 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3 py-2 text-sm text-[#292824] disabled:opacity-50 focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="tx-ref" className="block text-xs font-medium text-[#292824]">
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
                  className="mt-1 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3 py-2 font-mono text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-[#292824]">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="h-4 w-4 rounded accent-[#292824]"
              />
              <span>Keep my name off the note</span>
            </label>

            <div>
              <label htmlFor="supporter-msg" className="block text-xs font-medium text-[#292824]">
                Note for {creatorDisplayName} (optional)
              </label>
              <textarea
                id="supporter-msg"
                rows={2}
                maxLength={500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Keep building!"
                className="mt-1 w-full rounded-lg border border-[#EAE6DE] bg-[#FBF9F5] px-3 py-2 text-sm text-[#292824] focus:border-[#292824] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#292824]">
                eSewa receipt screenshot (optional, up to 2 MB)
              </label>
              <label className="mt-1.5 flex cursor-pointer items-center justify-between rounded-lg border border-dashed border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-2.5 text-xs text-[#68665E] hover:border-[#A54A35]">
                <span className="truncate">
                  {screenshotFile
                    ? screenshotFile.name
                    : "Attach eSewa receipt screenshot"}
                </span>
                <Upload className="h-4 w-4 shrink-0 text-[#292824]" />
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleScreenshotChange}
                  className="sr-only"
                />
              </label>
            </div>

            <label className="flex cursor-pointer items-start gap-2 text-xs leading-5 text-[#292824]">
              <input
                type="checkbox"
                required
                checked={paymentCompleted}
                onChange={(e) => setPaymentCompleted(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#292824]"
              />
              <span>I have already sent {formatNpr(effectiveAmount)} to {accountHolderName} using eSewa.</span>
            </label>

            <button
              type="submit"
              disabled={submitting || !paymentCompleted}
              className="w-full rounded-lg bg-[#292824] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#171715] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Submitting confirmation..." : "Submit payment confirmation"}
            </button>

            <p className="text-center text-[11px] leading-relaxed text-[#68665E]">
              This records your transfer for {creatorDisplayName} to verify. It does not make an eSewa payment; scan the QR above to send the money directly.
            </p>
          </form>
        </div>
      )}
    </div>
  );
}

function ChiyaThankYou({ amount }: { amount: number }) {
  return (
    <div className="chiya-thank-you paper-grain" role="status" aria-live="polite">
      <svg viewBox="0 0 180 150" aria-hidden="true" className="mx-auto h-36 w-44 overflow-visible">
        <path className="cup-steam" d="M67 54c-9-9 9-13 0-23" />
        <path className="cup-steam cup-steam-two" d="M90 50c-9-9 9-13 0-23" />
        <path className="cup-steam cup-steam-three" d="M113 54c-9-9 9-13 0-23" />
        <g className="cup-group">
          <path d="M44 67h83l-7 47c-1 8-7 13-15 13H67c-8 0-14-5-15-13l-8-47Z" fill="#FFFFFF" stroke="#292824" strokeWidth="3" />
          <path d="M127 77h10c23 0 22 35 0 35h-13" fill="none" stroke="#292824" strokeWidth="7" strokeLinecap="round" />
          <path d="M49 78h73l-4 31H54l-5-31Z" fill="#A54A35" className="tea-fill" />
        </g>
        <path d="M39 132h104" stroke="#292824" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <p className="handwritten mt-1 text-2xl text-[#292824]">धन्यवाद!</p>
      <p className="font-display mt-1 text-lg font-medium text-[#292824]">
        Dhanyabad for the cup of chiya.
      </p>
      <p className="mt-1 text-sm font-semibold text-[#292824]">{formatNpr(amount)} shared</p>
      <p className="mx-auto mt-2 max-w-xs text-xs leading-5 text-[#68665E]">
        You’ve made someone’s day a little warmer.
      </p>
    </div>
  );
}
