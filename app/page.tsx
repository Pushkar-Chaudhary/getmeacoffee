import { ArrowDown, ArrowRight, Check, Coffee, Heart, Leaf, QrCode, ShieldCheck, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "GetMeChiya — A little support, a lot of warmth",
  description:
    "A cozy corner for Nepal's makers. Discover independent creators and support their work directly through eSewa.",
  alternates: { canonical: "/" },
};

const qrUrl = "/nvmpushkar-esewa-qr.jpg";

const steps = [
  { number: "01", title: "Find your person", text: "Meet the developers, artists, writers, and makers behind things you love." },
  { number: "02", title: "Send a little chiya", text: "Choose a comfortable amount and scan their personal eSewa QR." },
  { number: "03", title: "Keep good work going", text: "Your support goes straight to the creator, with no merchant detours." },
];

const features = [
  { icon: QrCode, title: "Direct, person to person", text: "Creators receive support through their own personal eSewa QR." },
  { icon: ShieldCheck, title: "Creator verified", text: "Support only appears in public totals after the creator confirms it." },
  { icon: Leaf, title: "Made for makers here", text: "A friendly home for Nepal's independent creative community." },
];

function SpiralMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 220 220" fill="none" className={className}>
      <path d="M110 20c49.7 0 90 40.3 90 90s-40.3 90-90 90-90-40.3-90-90 40.3-90 90-90Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M110 42c37.6 0 68 30.4 68 68s-30.4 68-68 68-68-30.4-68-68 30.4-68 68-68Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M110 65c24.9 0 45 20.1 45 45s-20.1 45-45 45-45-20.1-45-45 20.1-45 45-45Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M110 88c12.2 0 22 9.8 22 22s-9.8 22-22 22-22-9.8-22-22 9.8-22 22-22Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M110 110c0-8 12-8 12 0 0 14-24 14-24 0 0-26 38-26 38 0 0 38-52 38-52 0 0-38 70-38 70 0" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M110 110c23 12 40 24 62 17" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export default function HomePage() {
  return (
    <div className="chiya-page overflow-hidden bg-[#f7f0e4] text-[#35251d]">
      <section className="relative isolate mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-12 sm:px-8 sm:pt-20 lg:min-h-[690px] lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:px-12 lg:pb-24">
        <div className="pointer-events-none absolute -left-32 top-8 -z-10 text-[#b85e3b]/10">
          <SpiralMark className="h-[440px] w-[440px]" />
        </div>
        <div className="relative">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#d8c8ae] bg-[#fbf7ef]/80 px-4 py-2 text-xs font-semibold uppercase tracking-[.18em] text-[#80513b]">
            <span className="h-2 w-2 rounded-full bg-[#82916a]" /> A little warmth goes a long way
          </p>
          <h1 className="font-display mt-7 max-w-3xl text-[3.5rem] font-medium leading-[.99] tracking-[-.055em] text-[#402a20] sm:text-7xl lg:text-[5.5rem]">
            Good things grow over <span className="text-[#b45d3c]">chiya.</span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-8 text-[#715f52] sm:text-lg">
            A cozy corner for Nepal’s makers. Find the people making things you love, and send a little support their way—like saving them a seat at your favorite chiya pasal.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/creators" className="inline-flex items-center gap-2 rounded-full bg-[#4c3428] px-6 py-3.5 text-sm font-semibold text-[#fffaf1] shadow-[0_8px_20px_-10px_#4c3428] transition hover:-translate-y-0.5 hover:bg-[#634332]">
              Meet the makers <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/signup" className="rounded-full border border-[#cbb89e] bg-[#fbf7ef]/70 px-6 py-3.5 text-sm font-semibold text-[#4c3428] transition hover:border-[#a95b3e] hover:bg-white">
              Set up your page
            </Link>
          </div>
          <a href="#how-it-works" className="mt-12 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[.16em] text-[#92765d] hover:text-[#4c3428]">
            A simpler way to support <ArrowDown className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="relative mx-auto w-full max-w-[470px] lg:ml-auto">
          <SpiralMark className="absolute -right-14 -top-14 -z-10 h-44 w-44 rotate-12 text-[#b45d3c]/35" />
          <div className="rotate-[-1deg] rounded-[2rem] border border-[#ddcdb6] bg-[#fffaf1] p-3 shadow-[0_30px_80px_-40px_rgba(71,48,32,.45)] sm:p-4">
            <div className="rounded-[1.5rem] border border-[#eadfcd] bg-[#f4ead9] px-5 pb-5 pt-6 sm:px-7 sm:pb-7">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#9b6849]">My chiya fund</p>
                  <h2 className="font-display mt-1 text-3xl font-medium tracking-tight text-[#402a20]">@nvmpushkar</h2>
                </div>
                <span className="grid h-11 w-11 place-items-center rounded-full bg-[#e9d7b8] text-[#81533c]"><Coffee className="h-5 w-5" /></span>
              </div>
              <p className="mt-3 text-sm leading-6 text-[#715f52]">If something I made made your day, you can make mine with a cup of chiya. Dhanyabad! ☕</p>
              <div className="mt-5 rounded-2xl border border-[#e8dcc9] bg-white p-3 shadow-sm sm:p-4">
                <Image src={qrUrl} alt="Pushkar Chaudhary’s personal eSewa QR code" width={909} height={1600} unoptimized priority className="mx-auto h-auto max-h-[390px] w-auto rounded-lg object-contain" />
              </div>
              <div className="mt-4 flex items-center justify-between text-xs text-[#826e5b]">
                <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#4e9b3d]" /> Scan with eSewa</span>
                <span>Pushkar Chaudhary</span>
              </div>
              <Link href="/creator/nvmpushkar" className="mt-5 flex items-center justify-center gap-2 rounded-full bg-[#4c3428] px-5 py-3 text-sm font-semibold text-[#fffaf1] transition hover:bg-[#634332]">
                Support Pushkar <Heart className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="absolute -bottom-5 -left-5 hidden -rotate-6 items-center gap-2 rounded-full border border-[#ddc9a9] bg-[#e8d7b8] px-4 py-2.5 text-xs font-semibold text-[#624634] shadow-sm sm:flex">
            <Sparkles className="h-4 w-4" /> Garam chiya, good company
          </div>
        </div>
      </section>

      <section className="border-y border-[#ddcdb6] bg-[#eee2ce]/70">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-5 py-5 text-center text-xs font-semibold uppercase tracking-[.15em] text-[#826d58] sm:gap-x-14">
          <span>Made for Nepal’s makers</span><span className="hidden h-1 w-1 rounded-full bg-[#b45d3c] sm:block" />
          <span>Direct eSewa support</span><span className="hidden h-1 w-1 rounded-full bg-[#b45d3c] sm:block" />
          <span>Best shared over chiya</span>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[.22em] text-[#a45a3c]">The good stuff is simple</p>
          <h2 className="font-display mt-4 text-4xl font-medium tracking-[-.04em] text-[#402a20] sm:text-5xl">A small cup. A big lift.</h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#786757] sm:text-base">Independent work takes heart. Here’s an easy way to give that heart a little back.</p>
        </div>
        <ol className="mt-14 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.number} className={`rounded-[1.5rem] border border-[#e3d5c0] p-7 sm:p-8 ${index === 1 ? "bg-[#e9ddc9]" : "bg-[#fbf7ef]"}`}>
              <span className="font-mono text-xs text-[#a45a3c]">{step.number} / 03</span>
              <h3 className="font-display mt-7 text-2xl font-medium text-[#402a20]">{step.title}</h3>
              <p className="mt-3 text-sm leading-7 text-[#786757]">{step.text}</p>
              <Check className="mt-8 h-5 w-5 text-[#87916a]" strokeWidth={1.6} />
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-[#4c3428] text-[#fff7e9]">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[.8fr_1.2fr] lg:items-center lg:px-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#d9b38a]">Thoughtfully brewed</p>
            <h2 className="font-display mt-4 text-4xl font-medium leading-tight tracking-[-.04em] sm:text-5xl">Support that feels close to home.</h2>
          </div>
          <div className="grid gap-7 sm:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="border-t border-[#795b48] pt-5">
                <Icon className="h-5 w-5 text-[#e0bb91]" strokeWidth={1.6} />
                <h3 className="mt-4 text-sm font-semibold">{title}</h3>
                <p className="mt-2 text-xs leading-6 text-[#ddc9b2]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-16 sm:px-8 md:flex-row md:items-center lg:px-12">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#a45a3c]">Put the kettle on</p>
          <h2 className="font-display mt-2 text-3xl font-medium text-[#402a20] sm:text-4xl">Your corner of the pasal is waiting.</h2>
          <p className="mt-2 text-sm text-[#786757]">Make a page, share what you do, and let your people find you.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/signup" className="rounded-full bg-[#4c3428] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#634332]">Start your page</Link>
          <Link href="/creators" className="rounded-full border border-[#cbb89e] px-6 py-3 text-sm font-semibold text-[#4c3428] transition hover:bg-[#eee2ce]">Browse makers</Link>
        </div>
      </section>
    </div>
  );
}
