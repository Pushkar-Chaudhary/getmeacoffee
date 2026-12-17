import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <article className="rounded-2xl border border-[#EAE6DE] bg-[#FFFFFF] p-6 sm:p-10">
        <h1 className="font-display text-3xl font-semibold text-[#292824]">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-[#68665E]">
          Last updated: December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#292824]/90">
          <section>
            <h2 className="font-display text-lg font-semibold text-[#292824]">
              1. Information we collect
            </h2>
            <p className="mt-2 text-[#68665E]">
              When you register as a creator, we store your name, email address,
              creator handle, profile details, and hashed password (when using
              email login). When a supporter makes a contribution, we store
              their name, email address, contribution amount in NPR, optional
              note, and payment verification references.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-[#292824]">
              2. Direct eSewa QR transfers
            </h2>
            <p className="mt-2 text-[#68665E]">
              We never collect or store your eSewa MPIN or password. Chiya friends
              send contributions directly through the eSewa app using the
              creator&apos;s personal QR code and submit an eSewa transaction
              reference (and optional receipt screenshot) for creator
              verification. Uploaded screenshots are restricted to the
              receiving creator and platform administrators.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-[#292824]">
              3. Anonymous support
            </h2>
            <p className="mt-2 text-[#68665E]">
              If you select anonymous support during checkout, your name and
              email are hidden from the creator&apos;s public page and supporter
              display, while payment verification records remain stored for
              accounting and fraud prevention.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-[#292824]">
              4. Cookies and sessions
            </h2>
            <p className="mt-2 text-[#68665E]">
              We use HTTP-only, SameSite session cookies strictly to keep
              authenticated users signed in securely.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
