import { CheckCircle2, Info, RotateCcw, Sparkles } from 'lucide-react';
import { useMemo } from 'react';
import { countNonBlankLines, SAMPLE_BATCH_INPUT } from '../lib/mca';

interface InputPanelProps {
  value: string;
  onChange: (next: string) => void;
  onSubmit: () => void;
  onLoadSample: () => void;
  onClear: () => void;
  inputNotice: string | null;
}

export function InputPanel({
  value,
  onChange,
  onSubmit,
  onLoadSample,
  onClear,
  inputNotice,
}: InputPanelProps) {
  const { count, duplicates } = useMemo(() => countNonBlankLines(value), [value]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      onSubmit();
    }
  };

  return (
    <section
      id="checker"
      aria-label="Identifier input panel"
      className="rounded-[14px] border border-[#e5e7eb] bg-white p-4 shadow-fs-card sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <label
            id="input-heading"
            htmlFor="identifier-textarea"
            className="block text-[15px] font-semibold text-[#192839]"
          >
            Enter CINs and LLPINs
          </label>
          <p id="input-help" className="mt-0.5 text-[13px] text-[#545454]">
            Paste one identifier per line. Mixed CINs and LLPINs, lowercase text, outer
            whitespace, blank lines, and CRLF/LF line endings are handled automatically.
          </p>
        </div>

        <div
          aria-live="polite"
          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#e5e7eb] bg-[#fafafa] px-3 py-1 text-[12px] font-medium text-[#323232] tabular-nums"
        >
          <span data-testid="live-count">
            {count === 1 ? '1 identifier' : `${count.toLocaleString('en-IN')} identifiers`}
          </span>
          {duplicates > 0 && (
            <span className="border-l border-[#d1d5db] pl-2 text-[#9a3412]">
              {duplicates.toLocaleString('en-IN')} duplicate{duplicates === 1 ? '' : 's'}
            </span>
          )}
        </div>
      </div>

      <textarea
        id="identifier-textarea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        rows={7}
        spellCheck={false}
        autoCapitalize="characters"
        autoCorrect="off"
        aria-describedby={inputNotice ? 'input-help input-notice' : 'input-help'}
        placeholder={SAMPLE_BATCH_INPUT.split('\n').slice(0, 6).join('\n')}
        className="font-mono-id mt-3 block w-full min-w-0 resize-y rounded-[10px] border border-[#d1d5db] bg-[#fafafa] px-3.5 py-3 text-[13px] leading-relaxed text-[#192839] placeholder:text-[#7a808b] transition-colors focus:border-[#864d94] focus:bg-white focus:outline-none focus:ring-[3px] focus:ring-[#f2e7f5]"
      />

      {inputNotice && (
        <div
          id="input-notice"
          role="status"
          className="mt-3 flex items-start gap-2 rounded-[10px] border border-[#f2e6da] bg-[#fff6ed] px-3 py-2 text-[13px] text-[#9a3412]"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{inputNotice}</span>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onSubmit}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[7px] bg-[#864d94] px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#713e7e]"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Check identifiers
          </button>

          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] border border-[#d1d5db] bg-white px-3.5 text-[13px] font-medium text-[#192839] transition-colors hover:border-[#864d94] hover:bg-[#f6eff8]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#864d94]" aria-hidden="true" />
            Try sample data
          </button>

          <button
            type="button"
            onClick={onClear}
            disabled={value.length === 0}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] border border-[#e5e7eb] bg-white px-3 text-[13px] font-medium text-[#545454] transition-colors hover:border-[#d1d5db] hover:text-[#192839] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>

        <p className="hidden text-[12px] text-[#5c616c] sm:block">
          Shortcut:{' '}
          <kbd className="font-mono-id rounded border border-[#d1d5db] bg-[#fafafa] px-1.5 py-0.5 text-[11px] text-[#323232]">
            Ctrl
          </kbd>{' '}
          +{' '}
          <kbd className="font-mono-id rounded border border-[#d1d5db] bg-[#fafafa] px-1.5 py-0.5 text-[11px] text-[#323232]">
            Enter
          </kbd>
        </p>
      </div>
    </section>
  );
}
