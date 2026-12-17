"use client";

import { Check, Copy, ExternalLink, Share2 } from "lucide-react";
import { useState } from "react";

export default function ShareProfileLink({
  url,
  disabledReason,
}: {
  url: string;
  disabledReason?: string;
}) {
  const [status, setStatus] = useState<string | null>(null);
  const disabled = Boolean(disabledReason);

  async function copyLink() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        copyWithSelectionFallback(url);
      }
      setStatus("Link copied. Paste it anywhere you share your work.");
    } catch {
      try {
        copyWithSelectionFallback(url);
        setStatus("Link copied. Paste it anywhere you share your work.");
      } catch {
        setStatus("Could not copy automatically. Select the link above and copy it.");
      }
    }
  }

  async function shareLink() {
    if (!navigator.share) {
      await copyLink();
      return;
    }

    try {
      await navigator.share({ title: "My GetMeChiya page", url });
      setStatus("Your page is ready to share.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      await copyLink();
    }
  }

  return (
    <section className="rounded-2xl border border-[#EAE6DE] bg-white p-5 sm:p-6" aria-labelledby="share-profile-heading">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="share-profile-heading" className="font-display text-lg font-semibold text-[#292824]">
            Share your public page
          </h2>
          <p className="mt-1 text-sm leading-6 text-[#68665E]">
            Add this link to your website, app, or social profiles so people can find and support your work.
          </p>
        </div>
        {!disabled && (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-[#55534C] hover:text-[#A54A35]"
          >
            Preview page <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <code className="min-w-0 flex-1 break-all rounded-xl border border-[#EAE6DE] bg-[#FBF9F5] px-3.5 py-3 text-sm text-[#292824]">
          {url}
        </code>
        <button
          type="button"
          onClick={copyLink}
          disabled={disabled}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#292824] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#171715] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {status?.startsWith("Link copied") ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          {status?.startsWith("Link copied") ? "Copied" : "Copy link"}
        </button>
        <button
          type="button"
          onClick={shareLink}
          disabled={disabled}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#EAE6DE] bg-white px-4 py-3 text-sm font-semibold text-[#292824] transition hover:bg-[#FBF9F5] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" /> Share
        </button>
      </div>

      {disabledReason ? (
        <p className="mt-3 text-sm text-[#6B685F]">{disabledReason}</p>
      ) : status ? (
        <p className="mt-3 text-sm text-[#6B685F]" role="status" aria-live="polite">{status}</p>
      ) : null}
    </section>
  );
}

function copyWithSelectionFallback(value: string) {
  const field = document.createElement("textarea");
  field.value = value;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  let copied = false;
  try {
    field.select();
    copied = document.execCommand("copy");
  } finally {
    field.remove();
  }
  if (!copied) throw new Error("Clipboard copy failed.");
}
