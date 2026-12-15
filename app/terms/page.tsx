import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <article className="rounded-md border border-[#D9C9B1] bg-[#FFF8EC] p-6 sm:p-10">
        <h1 className="font-display text-3xl font-semibold text-[#29231F]">
          Terms of Service
        </h1>
        <p className="mt-2 text-sm text-[#756353]">
          Last updated: December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#29231F]/90">
          <section>
            <h2 className="font-display text-lg font-semibold text-[#29231F]">
              1. Voluntary creator support
            </h2>
            <p className="mt-2 text-[#756353]">
              Contributions made through GetMeChiya are voluntary
              gifts in Nepali Rupees (NPR) to support independent creators,
              unless explicitly stated otherwise by the creator.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-[#29231F]">
              2. Creator responsibilities
            </h2>
            <p className="mt-2 text-[#756353]">
              Creators must represent their identity and work honestly, maintain
              accurate payout details, and comply with applicable laws of Nepal.
              Accounts engaging in impersonation, fraud, or abuse may be
              disabled by platform administrators.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-[#29231F]">
              3. Direct eSewa transfers and verification
            </h2>
            <p className="mt-2 text-[#756353]">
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
