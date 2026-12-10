import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <article className="rounded-xl border border-[#EAE4DC] bg-white p-6 sm:p-10">
        <h1 className="font-display text-3xl font-semibold text-[#29231F]">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-[#81766E]">
          Last updated: December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#29231F]/90">
          <section>
            <h2 className="font-display text-lg font-semibold text-[#29231F]">
              1. Information we collect
            </h2>
            <p className="mt-2 text-[#81766E]">
              When you register as a creator, we store your name, email address,
              creator handle, profile details, and hashed password (when using
              email login). When a supporter makes a contribution, we store
              their name, email address, contribution amount in NPR, optional
              note, and payment verification references.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-[#29231F]">
              2. Direct eSewa QR donations
            </h2>
            <p className="mt-2 text-[#81766E]">
              We never collect or store your eSewa MPIN or password. Supporters
              send contributions directly through the eSewa app using the
              creator&apos;s personal QR code and submit an eSewa transaction
              reference (and optional receipt screenshot) for creator
              verification. Uploaded screenshots are restricted to the
              receiving creator and platform administrators.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-[#29231F]">
              3. Anonymous support
            </h2>
            <p className="mt-2 text-[#81766E]">
              If you select anonymous support during checkout, your name and
              email are hidden from the creator&apos;s public page and supporter
              display, while payment verification records remain stored for
              accounting and fraud prevention.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-[#29231F]">
              4. Cookies and sessions
            </h2>
            <p className="mt-2 text-[#81766E]">
              We use HTTP-only, SameSite session cookies strictly to keep
              authenticated users signed in securely.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
