import { BookOpen, ChevronDown } from 'lucide-react';
import { useState } from 'react';

const CIN_PARTS = [
  {
    code: 'L',
    pos: '1',
    label: 'Listing Status',
    meaning: 'L = Listed on a recognized stock exchange, U = Unlisted.',
    swatch: 'border-[#d6b3e0] bg-[#f6eff8] text-[#5b2f66]',
  },
  {
    code: '17110',
    pos: '2–6',
    label: 'Industry Code (NIC)',
    meaning: '5-digit MoSPI NIC code. Legacy CINs retain NIC-2004 (17110 = textiles); newer SPICe+ CINs use NIC-2008.',
    swatch: 'border-[#bfdbfe] bg-[#eff6ff] text-[#1e40af]',
  },
  {
    code: 'MH',
    pos: '7–8',
    label: 'State / UT Code',
    meaning: '2-letter MCA RoC jurisdiction (MH = Maharashtra). Legacy codes OR, TG, UR are still seen on older CINs.',
    swatch: 'border-[#bbf7d0] bg-[#ecfdf3] text-[#166534]',
  },
  {
    code: '1973',
    pos: '9–12',
    label: 'Incorporation Year',
    meaning: '4-digit calendar year of incorporation (e.g., 1973). Pre-1900 CINs exist (e.g., 1863).',
    swatch: 'border-[#fed7aa] bg-[#fff6ed] text-[#9a3412]',
  },
  {
    code: 'PLC',
    pos: '13–15',
    label: 'Company Type',
    meaning: 'Ownership / class code: PTC, PLC, OPC, NPL (Sec. 8), GOI, SGC, FTC, ULL, ULT, GAP, GAT.',
    swatch: 'border-[#e5e7eb] bg-[#f9fafb] text-[#192839]',
  },
  {
    code: '019786',
    pos: '16–21',
    label: 'Registration No.',
    meaning: 'Zero-padded 6-digit sequential number allotted by the Registrar of Companies (RoC).',
    swatch: 'border-[#cbd5e1] bg-[#f8fafc] text-[#334155]',
  },
] as const;

export function CinAnatomySection() {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const active = CIN_PARTS[activeIdx] ?? CIN_PARTS[0];

  return (
    <section
      id="cin-anatomy"
      aria-labelledby="anatomy-heading"
      className="mt-8 rounded-[14px] border border-[#e5e7eb] bg-white"
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls="cin-anatomy-panel"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left sm:px-5"
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#f6eff8] text-[#864d94]">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 id="anatomy-heading" className="text-[14px] font-semibold text-[#192839]">
              CIN Anatomy &amp; LLPIN Comparison
            </h2>
            <p className="text-[12px] text-[#545454]">
              Expand to see how each segment of <span className="font-mono-id">L17110MH1973PLC019786</span> is structured
            </p>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#545454] transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id="cin-anatomy-panel"
          className="border-t border-[#e5e7eb] bg-[#fafafa] p-4 sm:p-5"
        >
          <p className="text-[13px] text-[#545454]">
            Click any segment below to inspect its position and meaning under the MCA 21-character
            CIN format (example: <strong>Reliance Industries Limited</strong>):
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="CIN segments">
            {CIN_PARTS.map((part, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={part.label}
                  type="button"
                  role="tab"
                  id={`cin-tab-${idx}`}
                  aria-controls="cin-segment-panel"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onKeyDown={(event) => {
                    const count = CIN_PARTS.length;
                    let next: number;
                    switch (event.key) {
                      case 'ArrowRight': next = (idx + 1) % count; break;
                      case 'ArrowLeft': next = (idx + count - 1) % count; break;
                      case 'Home': next = 0; break;
                      case 'End': next = count - 1; break;
                      default: return;
                    }
                    event.preventDefault();
                    setActiveIdx(next);
                    document.getElementById(`cin-tab-${next}`)?.focus();
                  }}
                  onClick={() => setActiveIdx(idx)}
                  className={`cursor-pointer rounded-[8px] border px-3 py-2 text-left transition-all ${part.swatch} ${
                    selected ? 'ring-2 ring-[#864d94] ring-offset-1' : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  <span className="block text-[10px] font-semibold opacity-80">
                    Pos {part.pos}
                  </span>
                  <span className="font-mono-id block text-[15px] font-semibold tracking-[0.04em]">
                    {part.code}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            id="cin-segment-panel"
            role="tabpanel"
            aria-labelledby={`cin-tab-${activeIdx}`}
            tabIndex={0}
            className="mt-3 rounded-[10px] border border-[#e5e7eb] bg-white px-4 py-3 text-[13px]"
          >
            <p className="font-semibold text-[#192839]">
              {active.label}{' '}
              <span className="ml-1 font-normal text-[#5c616c]">(positions {active.pos})</span>
            </p>
            <p className="mt-1 leading-relaxed text-[#545454]">{active.meaning}</p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-[10px] border border-[#e5e7eb] bg-white p-3.5 text-[12px]">
              <h3 className="font-semibold text-[#192839]">How LLPIN Differs (AAA-0000)</h3>
              <p className="mt-1 leading-relaxed text-[#545454]">
                Example: <span className="font-mono-id font-medium text-[#192839]">AAC-4362</span>.
                LLPINs contain a 3-letter sequential prefix, a hyphen separator, and a 4-digit
                number. They do <strong>not</strong> encode listing status, state/UT, incorporation
                year, industry code, or company type.
              </p>
            </div>
            <div className="rounded-[10px] border border-[#f2e6da] bg-[#fff6ed] p-3.5 text-[12px]">
              <h3 className="font-semibold text-[#9a3412]">Format Check vs. MCA Verification</h3>
              <p className="mt-1 leading-relaxed text-[#7c2d12]">
                Neither CIN nor LLPIN uses a public checksum digit. A valid result confirms syntax
                only — always verify legal name, active/strike-off status, and filings on{' '}
                <a
                  href="https://www.mca.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium underline underline-offset-2"
                >
                  mca.gov.in
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
