import { AlertCircle, AlertTriangle, Check, Copy, Info } from 'lucide-react';
import { useState } from 'react';
import type { DecodedSegment, ValidationResult } from '../lib/mca';

interface ResultDetailProps {
  item: ValidationResult;
}

function segmentToneClasses(status: DecodedSegment['status']): string {
  if (status === 'error') return 'border-[#fca5a5] bg-[#fef2f2] text-[#991b1b]';
  if (status === 'warning') return 'border-[#fdba74] bg-[#fff6ed] text-[#9a3412]';
  if (status === 'info') return 'border-[#cbd5e1] bg-[#f8fafc] text-[#334155]';
  return 'border-[#bbf7d0] bg-[#ecfdf3] text-[#166534]';
}

export function ResultDetail({ item }: ResultDetailProps) {
  const [copiedId, setCopiedId] = useState<'norm' | 'sugg' | null>(null);
  const [showFullOriginal, setShowFullOriginal] = useState(false);

  const handleCopy = async (text: string, which: 'norm' | 'sugg') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(which);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const isLongOriginal = item.original.length > 160;
  const displayOriginal =
    isLongOriginal && !showFullOriginal ? `${item.original.slice(0, 160)}…` : item.original;

  return (
    <div className="space-y-4 bg-[#fafafa] p-4 sm:p-5">
      {/* Header strip */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.06em] text-[#545454] uppercase">
            Line {item.lineNumber} · {item.kind} · {item.entityType}
          </p>
          <p className="font-mono-id mt-1 break-all text-[13px] font-medium text-[#192839]">
            {displayOriginal}
          </p>
          {isLongOriginal && (
            <button
              type="button"
              onClick={() => setShowFullOriginal((prev) => !prev)}
              className="mt-1 cursor-pointer text-[12px] font-medium text-[#864d94] underline underline-offset-2"
            >
              {showFullOriginal ? 'Collapse full text' : `Show all ${item.original.length} characters`}
            </button>
          )}
          {item.referenceSampleName && (
            <p className="mt-1.5 inline-flex flex-wrap items-center gap-1.5 rounded-full border border-[#e4cee9] bg-[#f6eff8] px-2.5 py-0.5 text-[12px] text-[#5b2f66]">
              <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Public reference sample: <strong>{item.referenceSampleName}</strong> (not a live MCA query)
              </span>
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => handleCopy(item.normalized, 'norm')}
          className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] border border-[#d1d5db] bg-white px-2.5 text-[12px] font-medium text-[#192839] transition-colors hover:border-[#864d94]"
        >
          {copiedId === 'norm' ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#15803d]" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy normalized
            </>
          )}
        </button>
      </div>

      {/* Color-coded segment tiles */}
      {item.segments.length > 0 && (
        <div>
          <h4 className="mb-2 text-[12px] font-semibold text-[#192839]">Segment Breakdown</h4>
          <div className="flex flex-wrap gap-2">
            {item.segments.map((seg) => (
              <div
                key={`${seg.key}-${seg.positions}`}
                className={`min-w-0 max-w-full rounded-[8px] border px-2.5 py-1.5 ${segmentToneClasses(seg.status)}`}
              >
                <div className="text-[10px] font-medium opacity-85">
                  Pos {seg.positions} · {seg.label}
                </div>
                <div className="font-mono-id break-all text-[13px] font-semibold">
                  {seg.rawValue}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 overflow-hidden rounded-[10px] border border-[#e5e7eb] bg-white">
            <dl className="divide-y divide-[#e5e7eb]">
              {item.segments.map((seg) => (
                <div
                  key={`detail-${seg.key}-${seg.positions}`}
                  className="grid grid-cols-1 gap-1 px-3 py-2.5 text-[13px] sm:grid-cols-12 sm:gap-3"
                >
                  <dt className="font-medium text-[#192839] sm:col-span-3">
                    {seg.label}
                    <span className="ml-1.5 text-[11px] font-normal text-[#5c616c]">
                      (pos {seg.positions})
                    </span>
                  </dt>
                  <dd className="min-w-0 sm:col-span-9">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-mono-id break-all rounded bg-[#f3f4f6] px-1.5 py-0.5 text-[12px] font-medium text-[#192839]">
                        {seg.rawValue}
                      </span>
                      <span className="font-medium text-[#192839]">{seg.decodedValue}</span>
                      {seg.authority && (
                        <span className="text-[11px] text-[#5c616c]">· {seg.authority}</span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-[#545454]">
                      {seg.explanation}
                    </p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}

      {/* Encoded metadata grid (explicitly shows "Not encoded in LLPIN") */}
      <div className="grid grid-cols-2 gap-2.5 rounded-[10px] border border-[#e5e7eb] bg-white p-3 text-[12px] sm:grid-cols-3 lg:grid-cols-6">
        <div className="min-w-0">
          <div className="text-[#5c616c]">Listing status</div>
          <div className="mt-0.5 break-words font-medium text-[#192839]">{item.listingStatus}</div>
        </div>
        <div className="min-w-0">
          <div className="text-[#5c616c]">State / UT</div>
          <div className="mt-0.5 break-words font-medium text-[#192839]">{item.stateOrUt}</div>
        </div>
        <div className="min-w-0">
          <div className="text-[#5c616c]">Incorporation year</div>
          <div className="mt-0.5 break-words font-medium text-[#192839]">{item.incorporationYear}</div>
        </div>
        <div className="min-w-0">
          <div className="text-[#5c616c]">Company type</div>
          <div className="mt-0.5 break-words font-medium text-[#192839]">{item.companyType}</div>
        </div>
        <div className="min-w-0">
          <div className="text-[#5c616c]">Industry (NIC)</div>
          <div className="mt-0.5 break-words font-medium text-[#192839]">{item.industryCode}</div>
        </div>
        <div className="min-w-0">
          <div className="text-[#5c616c]">Reg. number</div>
          <div className="font-mono-id mt-0.5 break-all font-medium text-[#192839]">
            {item.registrationNumber}
          </div>
        </div>
      </div>

      {/* Definite Structural Errors */}
      {item.errors.length > 0 && (
        <div
          role="alert"
          className="rounded-[10px] border border-[#fecaca] bg-[#fef2f2] p-3"
        >
          <h4 className="flex items-center gap-1.5 text-[12px] font-semibold text-[#991b1b]">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            Validation Errors ({item.errors.length})
          </h4>
          <ul className="mt-2 space-y-1.5 text-[13px] text-[#7f1d1d]">
            {item.errors.map((err, idx) => (
              <li key={`${err.code}-${idx}`}>
                <span className="font-medium">{err.segment}:</span> {err.message}
                {err.detail && (
                  <p className="mt-0.5 text-[12px] text-[#991b1b]/90">{err.detail}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Warnings (historical, uncertain, duplicates, cross-field) */}
      {item.warnings.length > 0 && (
        <div className="rounded-[10px] border border-[#fed7aa] bg-[#fff6ed] p-3">
          <h4 className="flex items-center gap-1.5 text-[12px] font-semibold text-[#9a3412]">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            Warnings &amp; Historical Context ({item.warnings.length})
          </h4>
          <ul className="mt-2 space-y-1.5 text-[13px] text-[#7c2d12]">
            {item.warnings.map((warn, idx) => (
              <li key={`${warn.code}-${idx}`}>
                <span className="font-medium">{warn.segment}:</span> {warn.message}
                {warn.detail && (
                  <p className="mt-0.5 text-[12px] text-[#9a3412]/90">{warn.detail}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Explicit Suggestion (never auto-applied) */}
      {item.suggestion && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#e4cee9] bg-[#f6eff8] px-3 py-2.5 text-[13px] text-[#4a2554]">
          <div className="min-w-0">
            <span className="font-medium">Possible correction (not applied):</span>{' '}
            <span className="font-mono-id break-all font-semibold">{item.suggestion}</span>
          </div>
          <button
            type="button"
            onClick={() => handleCopy(item.suggestion ?? '', 'sugg')}
            className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-[6px] border border-[#d6b3e0] bg-white px-2.5 text-[12px] font-medium text-[#5b2f66] hover:bg-[#fcf7fe]"
          >
            {copiedId === 'sugg' ? (
              <>
                <Check className="h-3 w-3 text-[#15803d]" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" aria-hidden="true" />
                Copy suggestion
              </>
            )}
          </button>
        </div>
      )}

      {/* Informational Notes */}
      {item.notes.length > 0 && (
        <div className="rounded-[10px] border border-[#e5e7eb] bg-white p-3">
          <h4 className="flex items-center gap-1.5 text-[12px] font-semibold text-[#334155]">
            <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Notes ({item.notes.length})
          </h4>
          <ul className="mt-1.5 space-y-1 text-[12px] text-[#545454]">
            {item.notes.map((note, idx) => (
              <li key={`${note.code}-${idx}`}>
                <span className="font-medium text-[#323232]">{note.segment}:</span> {note.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
