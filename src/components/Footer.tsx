import { ExternalLink, ShieldCheck } from 'lucide-react';
import { BrandMark } from './BrandMark';

export function Footer() {
  return (
    <footer className="mt-16 bg-[#0a0d12] text-[#e2e8f0]">
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <BrandMark inverse />
            <p className="mt-3 max-w-md text-[13px] leading-relaxed text-[#b1bdca]">
              Client-side Indian CIN and LLPIN format validator and segment decoder designed
              for Chartered Accountants, lawyers, compliance professionals, and business owners.
            </p>
            <div className="mt-4 inline-flex items-start gap-2 rounded-[10px] border border-white/15 bg-white/5 px-3 py-2 text-[12px] leading-snug text-[#cbd5e1]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#c79bd4]" aria-hidden="true" />
              <span>
                100% browser-based. Identifiers are never uploaded, stored on a server, or sent
                to any third-party API.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-2 md:col-span-7 md:justify-items-end">
            <div>
              <h2 className="text-[11px] font-semibold tracking-[0.08em] text-[#9aa7b6] uppercase">
                Authoritative Sources
              </h2>
              <ul className="mt-3 space-y-2 text-[13px]">
                <li>
                  <a
                    href="https://www.mca.gov.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#d5dee8] transition-colors hover:text-white"
                  >
                    MCA21 Portal
                    <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.indiacode.nic.in/handle/123456789/2114?sam_handle=123456789/1362"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#d5dee8] transition-colors hover:text-white"
                  >
                    Companies Act, 2013
                    <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.indiacode.nic.in/handle/123456789/1983?sam_handle=123456789/1362"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#d5dee8] transition-colors hover:text-white"
                  >
                    LLP Act, 2008
                    <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://nicfinder.mospi.gov.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#d5dee8] transition-colors hover:text-white"
                  >
                    MoSPI NIC Finder
                    <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-[11px] font-semibold tracking-[0.08em] text-[#9aa7b6] uppercase">
                Live Verification
              </h2>
              <ul className="mt-3 space-y-2 text-[13px]">
                <li>
                  <a
                    href="https://www.filesure.in/tools/compliance-check"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#d5dee8] transition-colors hover:text-white"
                  >
                    FileSure Compliance Check
                    <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.filesure.in/search"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#d5dee8] transition-colors hover:text-white"
                  >
                    FileSure Company Search
                    <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.filesure.in/xbrl-viewer"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#d5dee8] transition-colors hover:text-white"
                  >
                    FileSure XBRL Viewer
                    <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/15 pt-6 text-[12px] leading-relaxed text-[#9aa7b6]">
          <p>
            <strong className="font-medium text-[#d5dee8]">Disclaimer:</strong> Built as an
            independent assessment prototype inspired by FileSure&apos;s design language. This
            tool is <strong className="font-medium text-[#d5dee8]">not</strong> officially
            endorsed by FileSure India Private Limited or the Ministry of Corporate Affairs
            (MCA). Structural format validation does not confirm entity existence, active
            status, or statutory compliance.
          </p>
        </div>
      </div>
    </footer>
  );
}
