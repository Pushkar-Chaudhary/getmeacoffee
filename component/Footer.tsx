import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="border-t-4 border-[#A3422D] bg-[#38251D] text-[#FFF8EC]">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
        <Link href="/" aria-label="GetMeChiya home" className="flex items-center gap-3">
          <Image src="/chiya-cup.svg" alt="" width={44} height={44} className="rounded-full border border-[#D9C9B1]" />
          <span>
            <span className="block font-display text-xl font-medium tracking-tight text-[#FFF8EC]">GetMeChiya</span>
            <span className="handwritten mt-1 block text-sm text-[#E0B796]">A little place for good people.</span>
          </span>
        </Link>
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#E0D1BD]">
          <Link href="/creators" className="hover:text-[#F1C978]">Tea shops</Link>
          <Link href="/projects" className="hover:text-[#F1C978]">Projects</Link>
          <Link href="/signup" className="hover:text-[#F1C978]">Open a tea shop</Link>
          <Link href="/privacy" className="hover:text-[#F1C978]">Privacy</Link>
          <Link href="/terms" className="hover:text-[#F1C978]">Terms</Link>
          <Link href="/report" className="hover:text-[#F1C978]">Report abuse</Link>
        </nav>
        <p className="text-xs text-[#E0D1BD]">© 2026 GetMeChiya · Made with warmth in Nepal</p>
      </div>
    </footer>
  );
}
