import type { BatchSummary } from '../lib/mca';

interface SummaryCardsProps {
  summary: BatchSummary;
}

interface StatItem {
  label: string;
  value: number;
  dotClass: string;
  valueClass: string;
  testId: string;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const stats: StatItem[] = [
    {
      label: 'Total identifiers',
      value: summary.total,
      dotClass: 'bg-[#864d94]',
      valueClass: 'text-[#192839]',
      testId: 'stat-total',
    },
    {
      label: 'Valid identifiers',
      value: summary.valid,
      dotClass: 'bg-[#16a34a]',
      valueClass: 'text-[#15803d]',
      testId: 'stat-valid',
    },
    {
      label: 'Invalid identifiers',
      value: summary.invalid,
      dotClass: 'bg-[#dc2626]',
      valueClass: 'text-[#b91c1c]',
      testId: 'stat-invalid',
    },
    {
      label: 'Company identifiers',
      value: summary.companies,
      dotClass: 'bg-[#3563c9]',
      valueClass: 'text-[#192839]',
      testId: 'stat-companies',
    },
    {
      label: 'LLP identifiers',
      value: summary.llps,
      dotClass: 'bg-[#e07000]',
      valueClass: 'text-[#192839]',
      testId: 'stat-llps',
    },
  ];

  return (
    <section aria-label="Validation summary" className="mt-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-[12px] border border-[#e5e7eb] bg-white px-4 py-3.5"
          >
            <div className="flex items-center gap-2 text-[12px] font-medium text-[#545454]">
              <span className={`h-2 w-2 shrink-0 rounded-full ${stat.dotClass}`} aria-hidden="true" />
              <span className="truncate">{stat.label}</span>
            </div>
            <p
              data-testid={stat.testId}
              className={`mt-1.5 text-[24px] font-semibold tracking-[-0.02em] tabular-nums ${stat.valueClass}`}
            >
              {stat.value.toLocaleString('en-IN')}
            </p>
          </div>
        ))}
      </div>

      {(summary.warningsCount > 0 || summary.duplicatesCount > 0 || summary.blankLinesSkipped > 0) && (
        <p className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[#545454]">
          {summary.warningsCount > 0 && (
            <span>
              <strong className="font-medium text-[#9a3412]">
                {summary.warningsCount.toLocaleString('en-IN')}
              </strong>{' '}
              with warnings or notes
            </span>
          )}
          {summary.duplicatesCount > 0 && (
            <span>
              <strong className="font-medium text-[#192839]">
                {summary.duplicatesCount.toLocaleString('en-IN')}
              </strong>{' '}
              duplicate row{summary.duplicatesCount === 1 ? '' : 's'} flagged
            </span>
          )}
          {summary.blankLinesSkipped > 0 && (
            <span>
              {summary.blankLinesSkipped.toLocaleString('en-IN')} blank line
              {summary.blankLinesSkipped === 1 ? '' : 's'} skipped
            </span>
          )}
        </p>
      )}
    </section>
  );
}
