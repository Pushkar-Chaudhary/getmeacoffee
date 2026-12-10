import { ArrowRight, CheckCircle2, Coffee, QrCode, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { formatNpr } from "@/lib/format";

export const metadata: Metadata = {
  title: "Sajilo – Support Nepali Developers, Creators & Designers",
  description:
    "Support independent developers, designers, and creators in Nepal. Discover creators, explore their work, and support them directly through eSewa.",
  alternates: { canonical: "/" },
};

const steps = [
  {
    step: "01",
    title: "Upload your personal eSewa QR",
    description:
      "Claim your link like /creator/pushkar, add your bio and projects, and upload your personal eSewa QR code—no merchant account or PAN required.",
  },
  {
    step: "02",
    title: "Supporters scan and pay directly",
    description:
      "Visitors pick an amount in NPR, scan your QR in eSewa, complete payment directly to you, and submit their eSewa transaction reference.",
  },
  {
    step: "03",
    title: "Verify in your creator dashboard",
    description:
      "Confirm incoming transfers in your eSewa app, verify pending donations in one click, and showcase verified support on your public page.",
  },
];

const creatorFeatures = [
  {
    icon: QrCode,
    title: "Direct personal eSewa QR",
    description:
      "Receive contributions straight to your personal eSewa wallet without merchant onboarding, PAN registration, or gateway commissions.",
  },
  {
    icon: Coffee,
    title: "Suggested NPR coffee tiers",
    description:
      "Offer friendly presets like NPR 50, NPR 100, NPR 200, and NPR 500 or let supporters choose a custom amount.",
  },
  {
    icon: ShieldCheck,
    title: "Creator-verified totals",
    description:
      "Every supporter confirmation starts as PENDING with duplicate reference protection and counts toward public totals only after you verify it.",
  },
  {
    icon: CheckCircle2,
    title: "Profiles & goal-based projects",
    description:
      "Share your portfolio, bio, and open-source or creative projects with milestone updates on a calm, distraction-free page.",
  },
];

export default function HomePage() {
  return (
    <div className="bg-[#FAF8F4] text-[#29231F]">
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 sm:pt-20 md:pb-28">
        <div className="grid items-center gap-12 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[#E9E3DC] bg-white px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#563B2E]">
              Sajilo — Get Me a Coffee
            </p>

            <h1 className="font-display mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-[#29231F] sm:text-5xl md:text-6xl">
              Support Nepali developers, creators, and designers directly.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#81766E] sm:text-lg">
              Support independent creators in Nepal through their personal eSewa
              QR code. Discover creators, explore their work, and back ideas in
              Nepali Rupees—without merchant barriers.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-[#563B2E] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#462F24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#563B2E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F4]"
              >
                Start your creator page
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>

              <Link
                href="/creators"
                className="inline-flex items-center gap-2 rounded-lg border border-[#E9E3DC] bg-white px-5 py-3 text-sm font-medium text-[#29231F] transition-colors hover:border-[#A67C5B] hover:text-[#563B2E]"
              >
                Explore creators
              </Link>

              <Link
                href="/projects"
                className="inline-flex items-center gap-2 rounded-lg border border-[#E9E3DC] bg-white px-5 py-3 text-sm font-medium text-[#29231F] transition-colors hover:border-[#A67C5B] hover:text-[#563B2E]"
              >
                Browse projects
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-[#E9E3DC] bg-white p-6 sm:p-8">
            <div className="flex items-center gap-4 border-b border-[#E9E3DC] pb-5">
              <Image
                src="/coffee-still.png"
                alt="Sajilo Get Me a Coffee cup illustration"
                width={64}
                height={64}
                className="h-14 w-14 rounded-full border border-[#E9E3DC] bg-[#FAF8F4] object-cover"
              />
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#A67C5B]">
                  Public creator profile
                </p>
                <p className="font-display text-lg font-semibold text-[#29231F]">
                  /creator/yourname
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <p className="text-sm leading-relaxed text-[#81766E]">
                Supporters choose an amount, scan your personal eSewa QR code,
                and submit their transaction reference for verification.
              </p>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {[50, 100, 200, 500].map((amt) => (
                  <div
                    key={amt}
                    className="rounded-lg border border-[#E9E3DC] bg-[#FAF8F4] px-3 py-2 text-center text-xs font-semibold text-[#563B2E]"
                  >
                    {formatNpr(amt)}
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-[#E9E3DC] bg-[#FAF8F4] px-3.5 py-2.5 text-xs text-[#81766E]">
                Direct person-to-person eSewa transfers with creator-verified
                supporter recognition.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial explanation */}
      <section className="border-y border-[#E9E3DC] bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 md:grid-cols-[0.9fr_1.1fr] md:py-20">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#29231F] sm:text-3xl">
            Simple creator support built for how Nepal pays.
          </h2>
          <div className="space-y-4 text-base leading-relaxed text-[#81766E]">
            <p>
              Independent developers, student makers, artists, and writers
              should not need business registration or a merchant PAN just to
              receive a NPR 100 coffee from someone who appreciates their work.
            </p>
            <p>
              Sajilo connects your public creator page directly to your personal
              eSewa QR code while giving you an organized dashboard to verify
              incoming contributions and publish projects.
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A67C5B]">
            How it works
          </p>
          <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#29231F]">
            From eSewa QR upload to verified support.
          </h2>
        </div>

        <ol className="mt-12 grid gap-8 md:grid-cols-3">
          {steps.map((item) => (
            <li
              key={item.step}
              className="rounded-xl border border-[#E9E3DC] bg-white p-6"
            >
              <span className="font-mono text-xs font-semibold text-[#A67C5B]">
                {item.step}
              </span>
              <h3 className="font-display mt-3 text-xl font-semibold text-[#29231F]">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#81766E]">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Features */}
      <section className="border-t border-[#E9E3DC] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A67C5B]">
              Designed for creators
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#29231F]">
              Focused tools for Nepali creators.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {creatorFeatures.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-xl border border-[#E9E3DC] bg-[#FAF8F4] p-6"
                >
                  <Icon className="h-5 w-5 text-[#563B2E]" strokeWidth={1.75} />
                  <h3 className="font-display mt-4 text-lg font-semibold text-[#29231F]">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#81766E]">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-[#E9E3DC] bg-[#FAF8F4]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-16 sm:px-6 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#29231F] sm:text-3xl">
              Ready to open your Sajilo page?
            </h2>
            <p className="mt-2 text-sm text-[#81766E]">
              Verify your email, upload your personal eSewa QR, and start
              receiving direct support.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/signup"
              className="rounded-lg bg-[#563B2E] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#462F24]"
            >
              Create your page
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-[#E9E3DC] bg-white px-5 py-3 text-sm font-medium text-[#29231F] transition-colors hover:border-[#A67C5B]"
            >
              Log in
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
