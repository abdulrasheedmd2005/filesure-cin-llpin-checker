export interface ParsedInputLine {
  /** 1-based line number in the raw multiline input. */
  lineNumber: number;
  /** Exact raw line string (CRLF/LF stripped, internal/outer chars preserved). */
  original: string;
  /** Trimmed and ASCII-uppercased representation. Internal chars are never mutated. */
  normalized: string;
  /** True if trimming outer whitespace or uppercasing ASCII letters changed the string. */
  wasNormalized: boolean;
}

export interface ParsedInputBatch {
  lines: ParsedInputLine[];
  blankLinesSkipped: number;
}

const ASCII_LOWER_RE = /[a-z]/g;

export function toAsciiUpper(value: string): string {
  return value.replace(ASCII_LOWER_RE, (ch) => ch.toUpperCase());
}

/**
 * Splits multiline text on Windows (\r\n), classic Mac (\r), or Unix (\n) line endings.
 * Preserves original line numbers and skips empty / whitespace-only lines.
 * Does NOT silently remove internal spaces, replace Unicode dashes, or alter characters.
 */
export function parseInputLines(rawInput: string): ParsedInputBatch {
  if (rawInput.length === 0) {
    return { lines: [], blankLinesSkipped: 0 };
  }

  const rawLines = rawInput.split(/\r\n|\n|\r/);
  const lines: ParsedInputLine[] = [];
  let blankLinesSkipped = 0;

  for (let i = 0; i < rawLines.length; i += 1) {
    const rawLine = rawLines[i] ?? '';
    const trimmed = rawLine.trim();

    if (trimmed.length === 0) {
      blankLinesSkipped += 1;
      continue;
    }

    const normalized = toAsciiUpper(trimmed);
    lines.push({
      lineNumber: i + 1,
      original: rawLine,
      normalized,
      wasNormalized: normalized !== rawLine,
    });
  }

  return { lines, blankLinesSkipped };
}

/**
 * Counts non-blank identifiers synchronously for the live counter in the input panel.
 */
export function countNonBlankLines(rawInput: string): { count: number; duplicates: number } {
  if (rawInput.length === 0) return { count: 0, duplicates: 0 };

  const seen = new Set<string>();
  let count = 0;
  let duplicates = 0;
  const rawLines = rawInput.split(/\r\n|\n|\r/);

  for (let i = 0; i < rawLines.length; i += 1) {
    const trimmed = (rawLines[i] ?? '').trim();
    if (trimmed.length === 0) continue;
    count += 1;
    const key = toAsciiUpper(trimmed);
    if (seen.has(key)) {
      duplicates += 1;
    } else {
      seen.add(key);
    }
  }

  return { count, duplicates };
}
