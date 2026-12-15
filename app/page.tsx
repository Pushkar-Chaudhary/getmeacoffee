import { ArrowDown, ArrowRight, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "GetMeChiya — A little chiya pasal for the internet",
  description:
    "Pull up a stool, meet Nepal's independent makers, and buy them a cup of chiya through direct eSewa support.",
  alternates: { canonical: "/" },
};

const qrUrl = "/nvmpushkar-esewa-qr.jpg";

export default function HomePage() {
  return (
    <div className="overflow-hidden bg-[#EADBC3] text-[#29231F]">
      <div
        aria-hidden="true"
        className="h-2 bg-[repeating-linear-gradient(90deg,#A3422D_0_38px,#F7E9D1_38px_76px)]"
      />
      <section className="paper-grain relative mx-auto max-w-7xl px-5 pb-12 pt-9 sm:px-8 sm:pb-16 sm:pt-14 lg:px-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[#BDA98E] pb-5">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[.16em] text-[#75452B]">
            <MapPin className="h-4 w-4" /> Pull up a stool, Nepal
          </p>
          <p className="handwritten text-base text-[#75452B]">
            Kettle&apos;s on · come as you are
          </p>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-12">
          <div>
            <p className="handwritten text-lg text-[#A3422D]">
              Garam chiya, ramailo guff
            </p>
            <h1 className="font-display mt-3 text-5xl font-medium leading-[1.02] tracking-[-.045em] text-[#38251D] sm:text-7xl lg:text-[5rem]">
              A little chiya pasal for the internet.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-[#756353] sm:text-lg">
              A familiar wooden counter, a hot glass, and a place to back the
              Nepali makers whose work you love.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/creators"
                className="inline-flex items-center gap-2 border border-[#75452B] bg-[#75452B] px-5 py-3 text-sm font-semibold text-[#FFF8EC] transition hover:bg-[#38251D]"
              >
                See who&apos;s at the counter <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 border border-[#BDA98E] bg-[#FFF8EC]/70 px-5 py-3 text-sm font-semibold text-[#38251D] transition hover:border-[#75452B]"
              >
                Set up your stall
              </Link>
            </div>
            <a
              href="#how-it-works"
              className="mt-7 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[.14em] text-[#756353] hover:text-[#75452B]"
            >
              How the house round works <ArrowDown className="h-3.5 w-3.5" />
            </a>
          </div>

          <figure className="relative">
            <Image
              src="/chiya-pasal.svg"
              alt="A welcoming Nepali chiya stall with a striped awning, steaming kettle, wooden counter, menu board, and stools"
              width={1200}
              height={720}
              priority
              className="w-full border-[6px] border-[#FFF8EC] shadow-[0_16px_35px_rgba(56,37,29,.2)]"
            />
            <figcaption className="absolute bottom-3 left-3 bg-[#38251D]/90 px-3 py-2 text-xs font-medium tracking-wide text-[#FFF8EC] sm:bottom-5 sm:left-5 sm:px-4 sm:py-3">
              OPEN · MAKERS WELCOME
            </figcaption>
          </figure>
        </div>

        <aside className="mt-10 grid border-y-2 border-[#75452B] bg-[#FFF8EC] shadow-[5px_6px_0_#D9C9B1] sm:grid-cols-[1fr_auto]">
          <div className="p-5 sm:p-7">
            <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#A3422D]">
              The owner&apos;s round · @nvmpushkar
            </p>
            <h2 className="font-display mt-2 text-3xl font-medium text-[#38251D]">
              One cup for Pushkar, please.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#756353]">
              If something I made made your day, make mine with a cup of chiya.
              Scan my personal eSewa QR and it goes straight to me. Dhanyabad!
            </p>
            <Link
              href="/creator/nvmpushkar"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#75452B] underline decoration-[#B86F48] underline-offset-4"
            >
              Visit my tea stall <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="flex items-center justify-center border-t border-[#D9C9B1] bg-white p-4 sm:border-l sm:border-t-0 sm:p-5">
            <Image
              src={qrUrl}
              alt="Pushkar Chaudhary’s personal eSewa QR code"
              width={909}
              height={1600}
              unoptimized
              priority
              className="h-56 w-auto object-contain sm:h-64"
            />
          </div>
        </aside>
      </section>

      <section className="border-y border-[#75452B] bg-[#A3422D] text-[#FFF8EC]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4 text-xs font-semibold uppercase tracking-[.14em] sm:px-8 lg:px-12">
          <span>Made for Nepal&apos;s makers</span>
          <span>Direct eSewa transfer</span>
          <span>One more glass?</span>
        </div>
      </section>

      <section
        id="how-it-works"
        className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24 lg:px-12"
      >
        <div className="grid gap-10 md:grid-cols-[.7fr_1.3fr] md:gap-20">
          <div>
            <p className="handwritten text-lg text-[#B86F48]">
              Come, sit a while
            </p>
            <h2 className="font-display mt-2 text-4xl font-medium leading-tight tracking-[-.035em] text-[#38251D] sm:text-5xl">
              Good work is better shared.
            </h2>
          </div>
          <ol className="divide-y divide-[#D9C9B1] border-y border-[#D9C9B1]">
            <li className="grid gap-2 py-5 sm:grid-cols-[5rem_1fr] sm:gap-5">
              <span className="font-mono text-xs text-[#B86F48]">01 / FIND</span>
              <div>
                <h3 className="font-display text-xl font-medium text-[#38251D]">
                  Pull up to someone&apos;s table
                </h3>
                <p className="mt-1 text-sm leading-6 text-[#756353]">
                  Meet the developers, artists, writers, and makers behind
                  things you love.
                </p>
              </div>
            </li>
            <li className="grid gap-2 py-5 sm:grid-cols-[5rem_1fr] sm:gap-5">
              <span className="font-mono text-xs text-[#B86F48]">02 / POUR</span>
              <div>
                <h3 className="font-display text-xl font-medium text-[#38251D]">
                  Send a little chiya
                </h3>
                <p className="mt-1 text-sm leading-6 text-[#756353]">
                  Choose an amount, scan their personal eSewa QR, and send it
                  straight to them.
                </p>
              </div>
            </li>
            <li className="grid gap-2 py-5 sm:grid-cols-[5rem_1fr] sm:gap-5">
              <span className="font-mono text-xs text-[#B86F48]">
                03 / SHARE
              </span>
              <div>
                <h3 className="font-display text-xl font-medium text-[#38251D]">
                  Leave a kind word
                </h3>
                <p className="mt-1 text-sm leading-6 text-[#756353]">
                  The maker checks their eSewa transfer and confirms your cup
                  arrived.
                </p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="bg-[#38251D] text-[#FFF8EC]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-center md:py-16 lg:px-12">
          <div className="max-w-2xl">
            <p className="handwritten text-lg text-[#E0B796]">
              Your stool is waiting
            </p>
            <h2 className="font-display mt-2 text-3xl font-medium leading-tight sm:text-4xl">
              Open a little tea shop of your own.
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#E0D1BD]">
              Share your work, set out your eSewa QR, and welcome the people who
              keep you making.
            </p>
          </div>
          <Link
            href="/signup"
            className="inline-flex shrink-0 items-center gap-2 border border-[#E0B796] px-5 py-3 text-sm font-semibold text-[#FFF8EC] transition hover:bg-[#FFF8EC] hover:text-[#38251D]"
          >
            Open your tea shop <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
