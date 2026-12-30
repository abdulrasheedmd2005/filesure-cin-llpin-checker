import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Search,
} from 'lucide-react';
import { Fragment, useMemo, useState } from 'react';
import {
  filterResults,
  resultsToCsv,
  resultsToTsv,
  triggerCsvDownload,
} from '../lib/mca';
import type { BatchResult, ResultFilter, ValidationResult } from '../lib/mca';
import { ResultDetail } from './ResultDetail';

interface ResultsSectionProps {
  batch: BatchResult;
}

const PAGE_SIZES = [25, 50, 100] as const;

function StatusBadge({ item }: { item: ValidationResult }) {
  if (!item.isValid) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#fecaca] bg-[#fef2f2] px-2.5 py-0.5 text-[12px] font-medium whitespace-nowrap text-[#b91c1c]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#dc2626]" aria-hidden="true" />
        Invalid
      </span>
    );
  }
  if (item.warnings.length > 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#fed7aa] bg-[#fff6ed] px-2.5 py-0.5 text-[12px] font-medium whitespace-nowrap text-[#9a3412]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#e07000]" aria-hidden="true" />
        Valid (note)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#bbf7d0] bg-[#ecfdf3] px-2.5 py-0.5 text-[12px] font-medium whitespace-nowrap text-[#15803d]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" aria-hidden="true" />
      Valid
    </span>
  );
}

function truncateDisplay(value: string, max = 30): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max)}…`;
}

export function ResultsSection({ batch }: ResultsSectionProps) {
  const [filter, setFilter] = useState<ResultFilter>('all');
  const [query, setQuery] = useState('');
  const [pageSize, setPageSize] = useState<number>(25);
  const [page, setPage] = useState(1);
  const [expandedKey, setExpandedKey] = useState<string | null>(() => {
    const first = batch.items[0];
    return batch.items.length === 1 && first ? `${first.lineNumber}-${first.normalized}` : null;
  });
  const [copiedAll, setCopiedAll] = useState(false);

  const filtered = useMemo(
    () => filterResults(batch.items, filter, query),
    [batch.items, filter, query],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * pageSize;
  const visibleItems = filtered.slice(pageStart, pageStart + pageSize);

  const handleFilterChange = (next: ResultFilter) => {
    setFilter(next);
    setPage(1);
  };

  const handleQueryChange = (next: string) => {
    setQuery(next);
    setPage(1);
  };

  const handleCopyFiltered = async () => {
    if (filtered.length === 0) return;
    try {
      await navigator.clipboard.writeText(resultsToTsv(filtered));
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      // Clipboard API may fail in non-secure contexts
    }
  };

  const handleExportCsv = () => {
    if (filtered.length === 0) return;
    const csv = resultsToCsv(filtered);
    triggerCsvDownload(csv, 'cin-llpin-validation-results.csv');
  };

  const toggleExpand = (key: string) => {
    setExpandedKey((prev) => (prev === key ? null : key));
  };

  const filterButtons: Array<{ key: ResultFilter; label: string; count: number }> = [
    { key: 'all', label: 'All results', count: batch.summary.total },
    { key: 'valid', label: 'Valid results', count: batch.summary.valid },
    { key: 'invalid', label: 'Invalid results', count: batch.summary.invalid },
    { key: 'company', label: 'Companies', count: batch.summary.companies },
    { key: 'llp', label: 'LLPs', count: batch.summary.llps },
  ];

  return (
    <section
      aria-labelledby="results-heading"
      className="mt-6 rounded-[14px] border border-[#e5e7eb] bg-white shadow-fs-card"
    >
      {/* Toolbar */}
      <div className="border-b border-[#e5e7eb] p-4 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="results-heading" className="text-[16px] font-semibold text-[#192839]">
              Validation Results
            </h2>
            <p className="mt-0.5 text-[12px] text-[#545454]">
              Showing {filtered.length.toLocaleString('en-IN')} of{' '}
              {batch.summary.total.toLocaleString('en-IN')} checked identifier
              {batch.summary.total === 1 ? '' : 's'} (original input order preserved).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyFiltered}
              disabled={filtered.length === 0}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[#d1d5db] bg-white px-3 text-[13px] font-medium text-[#192839] transition-colors hover:border-[#864d94] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {copiedAll ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#15803d]" aria-hidden="true" />
                  <span>Copied results</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy results</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filtered.length === 0}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[#864d94] bg-[#f6eff8] px-3 text-[13px] font-medium text-[#5b2f66] transition-colors hover:bg-[#ecdcf1] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Filters + search */}
        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Filter results" className="flex flex-wrap gap-1.5">
            {filterButtons.map((btn) => {
              const active = filter === btn.key;
              return (
                <button
                  key={btn.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleFilterChange(btn.key)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                    active
                      ? 'border-[#864d94] bg-[#864d94] text-white'
                      : 'border-[#e5e7eb] bg-[#fafafa] text-[#323232] hover:border-[#d1d5db] hover:bg-white'
                  }`}
                >
                  <span>{btn.label}</span>
                  <span
                    className={`tabular-nums ${active ? 'text-[#f2e7f5]' : 'text-[#5c616c]'}`}
                  >
                    {btn.count.toLocaleString('en-IN')}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#5c616c]"
              aria-hidden="true"
            />
            <label htmlFor="results-search" className="sr-only">
              Search results
            </label>
            <input
              id="results-search"
              type="search"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search ID, state, error…"
              className="h-9 w-full rounded-[7px] border border-[#d1d5db] bg-white pr-3 pl-8 text-[13px] text-[#192839] placeholder:text-[#7a808b] focus:border-[#864d94] focus:outline-none focus:ring-[3px] focus:ring-[#f2e7f5]"
            />
          </div>
        </div>
      </div>

      {/* Empty filtered state */}
      {filtered.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-[14px] font-medium text-[#192839]">No matching filtered results</p>
          <p className="mt-1 text-[13px] text-[#545454]">
            Try selecting a different filter or clearing your search query.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setQuery('');
              setPage(1);
            }}
            className="mt-4 inline-flex h-9 cursor-pointer items-center rounded-[7px] border border-[#d1d5db] bg-white px-3.5 text-[13px] font-medium text-[#192839] hover:border-[#864d94]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[1040px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#e5e7eb] bg-[#fafafa] text-[11px] font-semibold tracking-[0.04em] text-[#545454] uppercase">
                  <th scope="col" className="w-10 py-2.5 pl-5 pr-2">#</th>
                  <th scope="col" className="min-w-[195px] px-3 py-2.5">Identifier</th>
                  <th scope="col" className="w-[116px] px-3 py-2.5">Status</th>
                  <th scope="col" className="w-[82px] px-3 py-2.5">Entity</th>
                  <th scope="col" className="min-w-[96px] px-3 py-2.5">Listing</th>
                  <th scope="col" className="min-w-[130px] px-3 py-2.5">State / UT</th>
                  <th scope="col" className="min-w-[96px] px-3 py-2.5">Year</th>
                  <th scope="col" className="min-w-[126px] px-3 py-2.5">Type</th>
                  <th scope="col" className="min-w-[190px] px-3 py-2.5">Summary</th>
                  <th scope="col" className="w-[96px] py-2.5 pr-5 pl-2 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb]">
                {visibleItems.map((item) => {
                  const rowKey = `${item.lineNumber}-${item.normalized}`;
                  const isOpen = expandedKey === rowKey;
                  const panelId = `detail-desktop-${rowKey}`;

                  return (
                    <Fragment key={rowKey}>
                      <tr
                        className={`transition-colors hover:bg-[#fafafa] ${
                          isOpen ? 'bg-[#f6eff8]/40' : ''
                        }`}
                      >
                        <td className="py-3 pl-5 pr-2 align-top text-[12px] text-[#5c616c] tabular-nums">
                          {item.lineNumber}
                        </td>
                        <td className="px-3 py-3 align-top">
                          <div className="font-mono-id font-medium text-[#192839]">
                            {truncateDisplay(item.normalized, 24)}
                          </div>
                          {item.wasNormalized && (
                            <div className="mt-0.5 text-[11px] text-[#5c616c]">
                              from <span className="font-mono-id">{truncateDisplay(item.original, 22)}</span>
                            </div>
                          )}
                          {item.isDuplicate && (
                            <span className="mt-1 inline-flex items-center gap-1 rounded border border-[#fed7aa] bg-[#fff6ed] px-1.5 py-0.2 text-[10px] font-medium text-[#9a3412]">
                              Duplicate (line {item.duplicateOfLine})
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3 align-top">
                          <StatusBadge item={item} />
                        </td>
                        <td className="px-3 py-3 align-top whitespace-nowrap text-[#323232]">
                          {item.entityType}
                        </td>
                        <td className="px-3 py-3 align-top text-[#323232]">
                          <span className={item.kind === 'LLPIN' ? 'text-[12px] text-[#5c616c] italic' : ''}>
                            {item.listingStatus}
                          </span>
                        </td>
                        <td className="px-3 py-3 align-top text-[#323232]">
                          <span className={item.kind === 'LLPIN' ? 'text-[12px] text-[#5c616c] italic' : ''}>
                            {item.stateOrUt}
                          </span>
                        </td>
                        <td className="px-3 py-3 align-top tabular-nums text-[#323232]">
                          <span className={item.kind === 'LLPIN' ? 'text-[12px] text-[#5c616c] italic' : ''}>
                            {item.incorporationYear}
                          </span>
                        </td>
                        <td className="px-3 py-3 align-top text-[#323232]">
                          <span className={item.kind === 'LLPIN' ? 'text-[12px] text-[#5c616c] italic' : ''}>
                            {item.companyType}
                          </span>
                        </td>
                        <td className="px-3 py-3 align-top text-[12px] text-[#545454]">
                          {!item.isValid ? (
                            <span className="text-[#b91c1c]">
                              {item.errors[0]?.message}
                              {item.errors.length > 1 && ` (+${item.errors.length - 1} more)`}
                            </span>
                          ) : item.warnings.length > 0 ? (
                            <span className="inline-flex items-start gap-1 text-[#9a3412]">
                              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>{item.warnings[0]?.message}</span>
                            </span>
                          ) : item.referenceSampleName ? (
                            <span>{item.referenceSampleName}</span>
                          ) : (
                            <span>NIC: {item.industryCode === 'Not encoded in LLPIN' ? 'Not encoded in LLPIN' : item.industryCode.split(' — ')[0]}</span>
                          )}
                        </td>
                        <td className="py-3 pr-5 pl-2 text-right align-top">
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            onClick={() => toggleExpand(rowKey)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] border border-[#e5e7eb] bg-white px-2.5 py-1 text-[12px] font-medium text-[#192839] transition-colors hover:border-[#864d94] hover:text-[#864d94]"
                          >
                            <span>{isOpen ? 'Hide' : 'Inspect'}</span>
                            <ChevronDown
                              className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        </td>
                      </tr>
                      {isOpen && (
                        <tr>
                          <td colSpan={10} id={panelId} className="border-t border-[#e5e7eb] p-0">
                            <ResultDetail item={item} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile / Tablet Card Layout */}
          <div className="divide-y divide-[#e5e7eb] lg:hidden">
            {visibleItems.map((item) => {
              const rowKey = `${item.lineNumber}-${item.normalized}`;
              const isOpen = expandedKey === rowKey;
              const panelId = `detail-mobile-${rowKey}`;

              return (
                <article key={`mob-${rowKey}`} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#5c616c]">
                        Line {item.lineNumber} · {item.entityType}
                      </p>
                      <p className="font-mono-id mt-0.5 break-all text-[14px] font-semibold text-[#192839]">
                        {truncateDisplay(item.normalized, 36)}
                      </p>
                      {item.isDuplicate && (
                        <span className="mt-1 inline-block rounded border border-[#fed7aa] bg-[#fff6ed] px-1.5 py-0.5 text-[10px] font-medium text-[#9a3412]">
                          Duplicate (line {item.duplicateOfLine})
                        </span>
                      )}
                    </div>
                    <StatusBadge item={item} />
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-[12px]">
                    <div className="min-w-0">
                      <dt className="text-[#5c616c]">Listing</dt>
                      <dd className="break-words font-medium text-[#192839]">{item.listingStatus}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-[#5c616c]">Year</dt>
                      <dd className="break-words font-medium text-[#192839]">{item.incorporationYear}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-[#5c616c]">State / UT</dt>
                      <dd className="break-words font-medium text-[#192839]">{item.stateOrUt}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-[#5c616c]">Type</dt>
                      <dd className="break-words font-medium text-[#192839]">{item.companyType}</dd>
                    </div>
                  </dl>

                  {!item.isValid && item.errors[0] && (
                    <p className="mt-2.5 text-[12px] text-[#b91c1c]">
                      {item.errors[0].message}
                      {item.errors.length > 1 && ` (+${item.errors.length - 1} more errors)`}
                    </p>
                  )}

                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleExpand(rowKey)}
                    className="mt-3 inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[7px] border border-[#d1d5db] bg-[#fafafa] text-[12px] font-medium text-[#192839] hover:border-[#864d94]"
                  >
                    <span>{isOpen ? 'Hide details' : 'Inspect segments & details'}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div id={panelId} className="mt-3 overflow-hidden rounded-[10px] border border-[#e5e7eb]">
                      <ResultDetail item={item} />
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* Pagination */}
          {filtered.length > 25 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e7eb] px-4 py-3 text-[12px] text-[#545454] sm:px-5">
              <div className="flex items-center gap-2">
                <span>Rows per page:</span>
                <select
                  aria-label="Rows per page"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="h-8 rounded-[6px] border border-[#d1d5db] bg-white px-2 text-[12px] text-[#192839]"
                >
                  {PAGE_SIZES.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                <span className="tabular-nums">
                  {pageStart + 1}–{Math.min(pageStart + pageSize, filtered.length)} of{' '}
                  {filtered.length.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[6px] border border-[#d1d5db] bg-white px-2.5 font-medium text-[#192839] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Prev
                </button>
                <span className="px-2 tabular-nums">
                  Page {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[6px] border border-[#d1d5db] bg-white px-2.5 font-medium text-[#192839] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
