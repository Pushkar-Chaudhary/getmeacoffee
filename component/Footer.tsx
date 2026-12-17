import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="border-t border-[#EAE6DE] bg-white text-[#55534C]">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between">
        <Link href="/" aria-label="GetMeChiya home" className="flex items-center gap-2.5">
          <Image src="/chiya-cup.svg" alt="" width={36} height={36} className="rounded-xl bg-[#F4E7C1]" />
          <span className="font-display text-base font-semibold tracking-tight text-[#292824]">GetMeChiya</span>
        </Link>
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          <Link href="/creators" className="hover:text-[#A54A35]">Discover</Link>
          <Link href="/projects" className="hover:text-[#A54A35]">Projects</Link>
          <Link href="/signup" className="hover:text-[#A54A35]">For creators</Link>
          <Link href="/privacy" className="hover:text-[#A54A35]">Privacy</Link>
          <Link href="/terms" className="hover:text-[#A54A35]">Terms</Link>
          <Link href="/report" className="hover:text-[#A54A35]">Report abuse</Link>
        </nav>
        <p className="text-xs text-[#6B685F]">© 2026 GetMeChiya · Made with care in Nepal</p>
      </div>
    </footer>
  );
}
