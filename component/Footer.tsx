import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-[#ddcdb6] bg-[#f1e7d7]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-9 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
        <div>
          <p className="font-display text-xl font-medium tracking-tight text-[#402a20]">GetMeChiya</p>
          <p className="mt-1 max-w-sm text-xs leading-5 text-[#786757]">
            A cozy corner for Nepal’s independent makers. Best shared over chiya.
          </p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#786757]">
          <Link href="/creators" className="transition-colors hover:text-[#a45a3c]">Creators</Link>
          <Link href="/projects" className="transition-colors hover:text-[#a45a3c]">Projects</Link>
          <Link href="/signup" className="transition-colors hover:text-[#a45a3c]">Start a page</Link>
          <Link href="/privacy" className="transition-colors hover:text-[#a45a3c]">Privacy</Link>
          <Link href="/terms" className="transition-colors hover:text-[#a45a3c]">Terms</Link>
          <Link href="/report" className="transition-colors hover:text-[#a45a3c]">Report abuse</Link>
        </nav>
        <p className="text-xs text-[#927c68]">© 2026 GetMeChiya · Made with warmth in Nepal</p>
      </div>
    </footer>
  );
}
