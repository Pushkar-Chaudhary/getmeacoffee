import { ArrowRight, Check, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "GetMeChiya — Support the people who make things",
  description:
    "A simple way to support Nepal's independent creators. Send a little chiya through eSewa and leave a kind note.",
  alternates: { canonical: "/" },
};

const featured = [
  { name: "Artists", note: "Illustration, craft & design", href: "/creators/artists", mark: "Aa" },
  { name: "Writers", note: "Stories, words & ideas", href: "/creators/writers", mark: "क" },
  { name: "Developers", note: "Open source & the web", href: "/creators/developers", mark: "{ }" },
];

export default function HomePage() {
  return (
    <div className="bg-[#FBF9F5] text-[#292824]">
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[1fr_.9fr] lg:gap-20 lg:pb-28 lg:pt-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#656258] ring-1 ring-[#E9E5DC]">
            <MapPin className="h-3.5 w-3.5 text-[#A54A35]" aria-hidden="true" />
            Made for Nepal’s creative community
          </p>
          <h1 className="font-display mt-7 max-w-xl text-5xl font-semibold leading-[1.04] tracking-[-.045em] text-[#292824] sm:text-6xl lg:text-[4.4rem]">
            Good work deserves a little <span className="text-[#A54A35]">chiya.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-[#68665E] sm:text-lg sm:leading-8">
            Find the Nepali makers you love, or send Pushkar a little thank-you through eSewa. Every cup goes straight to its creator.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/signup" className="inline-flex items-center gap-2 rounded-full bg-[#F3C84B] px-6 py-3.5 text-sm font-semibold text-[#292824] transition hover:bg-[#EAB92F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A54A35] focus-visible:ring-offset-2">
              Create your page <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/creators" className="rounded-full px-5 py-3.5 text-sm font-semibold text-[#45433D] transition hover:bg-white hover:text-[#A54A35]">
              Discover creators
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#6B685F]">
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-[#55745A]" /> Direct eSewa support</span>
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-[#55745A]" /> Made for Nepali creators</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[440px]">
          <div className="absolute -right-4 -top-5 h-24 w-24 rounded-full bg-[#F4E7C1]" aria-hidden="true" />
          <div className="absolute -bottom-5 -left-4 h-20 w-20 rounded-full bg-[#F4E7C1]" aria-hidden="true" />
          <div className="relative rounded-[1.75rem] border border-[#EAE6DE] bg-white p-6 shadow-[0_20px_55px_rgba(42,38,30,.09)] sm:p-8">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F4E7C1] font-display text-xl font-semibold text-[#73582A]">PC</div>
              <div><p className="font-semibold text-[#292824]">Pushkar Chaudhary</p><p className="mt-1 text-sm text-[#6B685F]">Nepali creator · @nvmpushkar</p></div>
            </div>
            <p className="mt-5 text-sm leading-6 text-[#68665E]">If my work has helped or inspired you, send a little chiya straight to my eSewa.</p>
            <div className="mt-5 flex flex-col items-center gap-4 rounded-2xl bg-[#FBF9F5] p-4 sm:flex-row sm:gap-5">
              <Link href="/creator/nvmpushkar" aria-label="Open Pushkar Chaudhary's eSewa support page">
                <Image src="/nvmpushkar-esewa-qr.jpg" alt="Pushkar Chaudhary's personal eSewa QR code" width={909} height={1600} unoptimized className="h-40 w-auto rounded-xl bg-white object-contain p-2" />
              </Link>
              <div className="text-center sm:text-left">
                <p className="text-sm font-semibold text-[#292824]">Scan with eSewa</p>
                <p className="mt-1 text-xs leading-5 text-[#6B685F]">Your transfer goes directly to Pushkar. Then share the transaction ID to leave a note.</p>
                <Link href="/creator/nvmpushkar" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#292824] underline decoration-[#A54A35] underline-offset-4 hover:text-[#A54A35]">View creator page <ArrowRight className="h-4 w-4" /></Link>
              </div>
            </div>
            <p className="mt-4 text-center text-xs text-[#6B685F]">The eSewa transfer is made directly to Pushkar.</p>
          </div>
        </div>
      </section>

      <section className="border-y border-[#EAE6DE] bg-white">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.14em] text-[#A54A35]">A little corner of Nepal</p>
              <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Meet your kind of people.</h2>
            </div>
            <Link href="/creators" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#55534C] hover:text-[#A54A35]">Explore all creators <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-9 grid gap-4 sm:grid-cols-3">
            {featured.map((item) => (
              <Link key={item.name} href={item.href} className="group flex items-center gap-4 rounded-2xl border border-[#ECE8E0] bg-[#FBF9F5] p-5 transition hover:-translate-y-0.5 hover:border-[#E5CF8B] hover:bg-[#FFFDF7]">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F4E7C1] font-display text-lg font-semibold text-[#73582A]">{item.mark}</span>
                <span className="min-w-0 flex-1"><span className="block font-semibold text-[#292824]">{item.name}</span><span className="mt-1 block text-sm text-[#6B685F]">{item.note}</span></span>
                <ArrowRight className="h-4 w-4 text-[#A9A59B] transition group-hover:translate-x-1 group-hover:text-[#A54A35]" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 sm:py-20 md:grid-cols-[.75fr_1.25fr] md:gap-20" id="how-it-works">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.14em] text-[#A54A35]">Easy as sharing a glass</p>
          <h2 className="font-display mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">A simple way to say, “keep going.”</h2>
          <p className="mt-4 text-sm leading-7 text-[#68665E]">No big gestures needed. Just a note, a little support, and a reason to make something tomorrow.</p>
        </div>
        <ol className="divide-y divide-[#EAE6DE] border-y border-[#EAE6DE]">
          {[
            ["01", "Find someone whose work you enjoy", "Meet local artists, writers, developers, and independent makers."],
            ["02", "Choose a little chiya", "Pick an amount and send it directly to their eSewa account."],
            ["03", "Leave a kind note", "Let them know their work made your day. That means a lot."],
          ].map(([number, title, description]) => (
            <li key={number} className="grid gap-2 py-5 sm:grid-cols-[3rem_1fr] sm:gap-4">
              <span className="pt-0.5 text-xs font-semibold tracking-wide text-[#A54A35]">{number}</span>
              <div><h3 className="text-base font-semibold text-[#292824]">{title}</h3><p className="mt-1 text-sm leading-6 text-[#6B685F]">{description}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-5 mb-16 overflow-hidden rounded-[2rem] bg-[#292824] sm:mx-8 sm:mb-20">
        <div className="mx-auto flex max-w-6xl flex-col gap-7 px-6 py-10 sm:px-10 sm:py-12 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl"><p className="text-xs font-semibold uppercase tracking-[.14em] text-[#F3C84B]">Your work belongs here</p><h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Make a little space for the people who back you.</h2><p className="mt-3 text-sm leading-6 text-white/70">Share what you make, set up your eSewa QR, and hear from the people cheering you on.</p></div>
          <Link href="/signup" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#F3C84B] px-6 py-3.5 text-sm font-semibold text-[#292824] transition hover:bg-[#EAB92F]">Create your page <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </div>
  );
}
