import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <article className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6 sm:p-10">
        <h1 className="font-display text-3xl font-semibold text-[#292824]">
          Terms of Service
        </h1>
        <p className="mt-2 text-sm text-[#68665E]">
          Last updated: December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#292824]/90">
          <section>
            <h2 className="font-display text-lg font-semibold text-[#292824]">
              1. Voluntary creator support
            </h2>
            <p className="mt-2 text-[#68665E]">
              Contributions made through GetMeChiya are voluntary
              gifts in Nepali Rupees (NPR) to support independent creators,
              unless explicitly stated otherwise by the creator.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-[#292824]">
              2. Creator responsibilities
            </h2>
            <p className="mt-2 text-[#68665E]">
              Creators must represent their identity and work honestly, maintain
              accurate payout details, and comply with applicable laws of Nepal.
              Accounts engaging in impersonation, fraud, or abuse may be
              disabled by platform administrators.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-[#292824]">
              3. Direct eSewa transfers and verification
            </h2>
            <p className="mt-2 text-[#68665E]">
              Contributions are sent directly from chiya friend to creator via personal
              eSewa QR codes. GetMeChiya does not process or custody funds and does
              not automatically verify personal eSewa transfers; creators review
              and verify each submitted transaction reference directly.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
