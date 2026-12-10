import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-[#E9E3DC] bg-[#FAF8F4]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-base font-semibold tracking-tight text-[#29231F]">
            Sajilo — Get Me a Coffee
          </p>
          <p className="mt-1 text-xs text-[#81766E]">
            Support independent developers, designers, and creators in Nepal
            directly through eSewa.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#81766E]"
        >
          <Link href="/creators" className="transition-colors hover:text-[#29231F]">
            Creators
          </Link>
          <Link href="/projects" className="transition-colors hover:text-[#29231F]">
            Projects
          </Link>
          <Link href="/signup" className="transition-colors hover:text-[#29231F]">
            Start a page
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-[#29231F]">
            Privacy Policy
          </Link>
          <Link href="/terms" className="transition-colors hover:text-[#29231F]">
            Terms of Service
          </Link>
          <Link href="/report" className="transition-colors hover:text-[#29231F]">
            Report Abuse
          </Link>
        </nav>

        <p className="text-xs text-[#81766E]">
          &copy; 2026 Sajilo — Get Me a Coffee
        </p>
      </div>
    </footer>
  );
}
