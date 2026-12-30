import { ExternalLink } from 'lucide-react';
import { BrandMark } from './BrandMark';

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#e5e7eb] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[61px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <a
            href="#top"
            className="inline-flex items-center rounded-md focus-visible:outline-2"
            aria-label="CIN and LLPIN Checker home"
          >
            <BrandMark />
          </a>
          <span className="hidden rounded-full border border-[#e5e7eb] bg-[#fafafa] px-2.5 py-0.5 text-[11px] font-medium text-[#545454] md:inline-flex">
            Independent Assessment Tool
          </span>
        </div>

        <nav aria-label="Primary navigation" className="flex items-center gap-1 sm:gap-2">
          <a
            href="#checker"
            className="rounded-md px-2.5 py-1.5 text-[13px] font-medium text-[#323232] transition-colors hover:bg-[#f6eff8] hover:text-[#192839]"
          >
            Checker
          </a>
          <a
            href="#cin-anatomy"
            className="hidden rounded-md px-2.5 py-1.5 text-[13px] font-medium text-[#323232] transition-colors hover:bg-[#f6eff8] hover:text-[#192839] sm:inline-flex"
          >
            CIN Anatomy
          </a>
          <a
            href="https://www.mca.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-[7px] border border-[#d1d5db] bg-white px-2.5 py-1.5 text-[13px] font-medium text-[#192839] transition-colors hover:border-[#a860b9] hover:text-[#864d94]"
          >
            <span>MCA21</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </nav>
      </div>
    </header>
  );
}
