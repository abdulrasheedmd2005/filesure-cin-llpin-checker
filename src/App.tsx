import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { CinAnatomySection } from './components/CinAnatomySection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { InputPanel } from './components/InputPanel';
import { ResultsSection } from './components/ResultsSection';
import { SummaryCards } from './components/SummaryCards';
import { SAMPLE_BATCH_INPUT, validateBatch } from './lib/mca';
import type { BatchResult } from './lib/mca';

export default function App() {
  const [inputValue, setInputValue] = useState('');
  const [batch, setBatch] = useState<BatchResult | null>(null);
  const [inputNotice, setInputNotice] = useState<string | null>(null);

  const handleCheck = (rawOverride?: string) => {
    const source = rawOverride ?? inputValue;
    if (source.trim().length === 0) {
      setBatch(null);
      setInputNotice(
        source.length === 0
          ? 'Paste at least one CIN or LLPIN above, or click “Try sample data” to explore a mixed batch.'
          : 'Only whitespace or blank lines were detected. Paste one CIN or LLPIN per line to validate.',
      );
      return;
    }

    setInputNotice(null);
    const result = validateBatch(source);
    setBatch(result);
  };

  const handleLoadSample = () => {
    setInputValue(SAMPLE_BATCH_INPUT);
    setInputNotice(null);
    setBatch(validateBatch(SAMPLE_BATCH_INPUT));
  };

  const handleInputChange = (value: string) => {
    setInputValue(value);
    setInputNotice(null);
    setBatch(null);
  };

  return (
    <div id="top" className="flex min-h-screen flex-col bg-white text-[#192839]">
      <Header />

      <main className="flex-1">
        {/* Compact restrained header strip echoing FileSure's free tool design */}
        <section className="fs-subtle-grid border-b border-[#e5e7eb]">
          <div className="mx-auto max-w-[1280px] px-4 py-7 sm:px-6 sm:py-9">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#f2e6da] bg-[#fff6ed] px-3 py-1 text-[12px] font-medium text-[#9a4f06]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e07000]" aria-hidden="true" />
              <span>Free Utility · Client-Side Format Validation</span>
            </div>

            <h1 className="mt-3 max-w-2xl text-[28px] leading-[1.2] font-semibold tracking-[-0.025em] text-[#192839] sm:text-[34px]">
              CIN &amp; LLPIN Checker
              <span className="block text-[#864d94]">for Indian compliance workflows</span>
            </h1>

            <p className="mt-2.5 max-w-2xl text-[14px] leading-relaxed text-[#545454] sm:text-[15px]">
              Validate and decode batches of Indian Corporate Identity Numbers (CIN) and LLP
              Identification Numbers (LLPIN) segment by segment. Format validation runs locally in
              your browser — it does not verify live MCA registration status.
            </p>

            <div className="mt-4 flex flex-wrap gap-2 text-[12px] font-medium text-[#323232]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e5e7eb] bg-white px-3 py-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#864d94]" aria-hidden="true" />
                NIC-2004 &amp; NIC-2008 aware
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e5e7eb] bg-white px-3 py-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#864d94]" aria-hidden="true" />
                Legacy state codes flagged, not rejected
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e5e7eb] bg-white px-3 py-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#864d94]" aria-hidden="true" />
                Formula-safe CSV &amp; TSV export
              </span>
            </div>
          </div>
        </section>

        {/* Primary workspace */}
        <div className="mx-auto max-w-[1280px] px-4 pt-6 sm:px-6 sm:pt-7">
          <InputPanel
            value={inputValue}
            onChange={handleInputChange}
            onSubmit={() => handleCheck()}
            onLoadSample={handleLoadSample}
            onClear={() => handleInputChange('')}
            inputNotice={inputNotice}
          />

          {batch && (
            <div key={batch.checkedAtIso}>
              <SummaryCards summary={batch.summary} />
              <ResultsSection batch={batch} />
            </div>
          )}

          <CinAnatomySection />
        </div>
      </main>

      <Footer />
    </div>
  );
}
