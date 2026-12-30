# CIN & LLPIN Checker

A client-side Indian **Corporate Identity Number (CIN)** and **Limited Liability Partnership Identification Number (LLPIN)** format validator and segment decoder, designed as a minimal financial and compliance utility inspired by [FileSure's](https://www.filesure.in) design language.

> **Independent Assessment Prototype:** This project is **not** officially endorsed by FileSure India Private Limited or the Ministry of Corporate Affairs (MCA). Format validation runs locally in your browser and does **not** verify live company existence, active/strike-off status, or filing compliance on MCA21.

---

## Features

- **Modular Segment-by-Segment Validation Engine (`src/lib/mca/`)**
  - Independent validators for CIN (21 ASCII alphanumeric characters across 6 segments) and LLPIN (`AAA-0000`, 8 characters including hyphen).
  - Never relies on a single monolithic regex; returns **multiple simultaneous, precise errors** when multiple segments fail.
  - Strictly distinguishes **definite structural errors** (`Invalid`) from **non-fatal warnings** (legacy codes, cross-field nuances, duplicates, uncertain mappings) and **informational notes**.
  - Never silently alters internal characters or changes the meaning of an identifier (explicit suggestions are offered separately without mutating the input).
- **Verified MCA & MoSPI Research ([`RESEARCH.md`](./RESEARCH.md))**
  - Documents statutory basis (Companies Act 2013 Sec. 12(3)(c), LLP Act 2008 Sec. 21(1), MoSPI NIC-2004/2008/2025).
  - **NIC-2004 vs NIC-2008 awareness:** Ships all 88 official NIC-2008 divisions plus shifted NIC-2004 divisions and verified 5-digit sub-classes; unmapped 5-digit numeric codes warn instead of causing false rejections.
  - **State/UT accuracy:** Distinguishes canonical MCA codes (`BR`, `CG`) from commonly confused GST/TIN codes (`BH`, `CT`, `AD`, `UK`) and preserves documented legacy MCA transitions (`OR`→`OD`, `TG`→`TS`, `UR`→`UT`) as warnings.
  - **Honest LLPIN handling:** Displays `Not encoded in LLPIN` for listing status, state/UT, incorporation year, company type, and industry code rather than guessing.
  - **Cross-identifier hints:** Recognizes `FCRN`, possible `FLLPIN`, `DIN` (8 digits), `PAN` (10 chars), and `GSTIN` (15 chars).
- **Batch Workflow & Exports**
  - Multiline textarea supporting mixed CINs/LLPINs, lowercase normalization, outer whitespace trimming, blank-line skipping, duplicate detection, and CRLF/LF line endings while preserving original input order.
  - Live identifier and duplicate counter + `Ctrl+Enter` / `Cmd+Enter` submit shortcut.
  - Responsive desktop table and mobile card layout (verified down to `320px` with zero horizontal overflow).
  - Status/entity filtering (`All`, `Valid`, `Invalid`, `Companies`, `LLPs`), instant search, and pagination (`25 / 50 / 100` rows per page) for batches containing thousands of identifiers.
  - Expandable per-row segment breakdown with color-coded position tiles and full error/warning explanations.
  - One-click TSV clipboard copy and **formula-injection-safe RFC-4180 CSV export**.
  - Collapsible educational **CIN Anatomy & LLPIN Comparison** section.
- **Privacy First:** 100% client-side. No backend, no API keys, no database, no data leaves your browser.

---

## Tech Stack

- **React 19** + **TypeScript** (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Vite 7** + **Tailwind CSS 4**
- **Lucide React**
- **Vitest** (unit tests) + **Playwright** (desktop & mobile E2E tests)
- **GitHub Actions** CI (`.github/workflows/ci.yml`)

---

## Local Development

```bash
npm install
npm run dev
```

### Quality & Verification Commands

```bash
npm run lint          # ESLint
npm run typecheck     # TypeScript strict check (tsc --noEmit)
npm test              # Vitest unit tests
npm run build         # Production build (dist/)
npm run test:e2e      # Playwright E2E (desktop + mobile Chromium)
```

---

## Project Structure

```text
├── RESEARCH.md                     # Authoritative CIN/LLPIN/NIC/state research & rules
├── .github/workflows/ci.yml        # CI: lint, typecheck, unit tests, build, E2E
├── e2e/checker.spec.ts             # Playwright desktop & mobile test suite
└── src/
    ├── lib/mca/                    # Framework-independent validation engine
    │   ├── data/
    │   │   ├── states.ts           # Current, legacy (OR/TG/UR) & GST-confused codes
    │   │   ├── companyTypes.ts     # MCA 3-letter codes with evidence confidence tiers
    │   │   ├── nicCodes.ts         # 88 NIC-2008 divisions, NIC-2004 shifts, verified sub-classes
    │   │   └── samples.ts          # Verified public reference examples & sample batch
    │   ├── validators/
    │   │   ├── cin.ts              # Independent 6-segment CIN validator
    │   │   └── llpin.ts            # Independent LLPIN validator
    │   ├── normalize.ts            # Line splitting, trimming, ASCII uppercasing
    │   ├── classify.ts             # Identifier pathway & unsupported-char detection
    │   ├── batch.ts                # Order-preserving batch engine & duplicate tracking
    │   ├── export.ts               # Filtering, TSV copy, formula-safe RFC-4180 CSV
    │   ├── types.ts                # Strict TypeScript contracts
    │   └── validator.test.ts       # Comprehensive Vitest suite (31 tests)
    └── components/
        ├── BrandMark.tsx
        ├── Header.tsx
        ├── InputPanel.tsx
        ├── SummaryCards.tsx
        ├── ResultsSection.tsx
        ├── ResultDetail.tsx
        ├── CinAnatomySection.tsx
        └── Footer.tsx
```

---

## Official Verification Disclaimer

Neither Indian CIN nor LLPIN contains a publicly documented checksum digit. A structurally valid identifier does **not** prove an entity exists or is active. Verify official records on the [MCA21 Portal](https://www.mca.gov.in/) (`MCA Services → Master Data → View Company or LLP Master Data`).
