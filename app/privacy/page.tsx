import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <article className="rounded-md border border-[#D9C9B1] bg-[#FFF8EC] p-6 sm:p-10">
        <h1 className="font-display text-3xl font-semibold text-[#29231F]">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-[#756353]">
          Last updated: December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#29231F]/90">
          <section>
            <h2 className="font-display text-lg font-semibold text-[#29231F]">
              1. Information we collect
            </h2>
            <p className="mt-2 text-[#756353]">
              When you register as a creator, we store your name, email address,
              creator handle, profile details, and hashed password (when using
              email login). When a supporter makes a contribution, we store
              their name, email address, contribution amount in NPR, optional
              note, and payment verification references.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-[#29231F]">
              2. Direct eSewa QR transfers
            </h2>
            <p className="mt-2 text-[#756353]">
              We never collect or store your eSewa MPIN or password. Chiya friends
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
            <p className="mt-2 text-[#756353]">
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
            <p className="mt-2 text-[#756353]">
              We use HTTP-only, SameSite session cookies strictly to keep
              authenticated users signed in securely.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
