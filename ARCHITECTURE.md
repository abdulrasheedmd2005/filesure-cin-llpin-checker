# System Architecture — CIN & LLPIN Checker

## 1. Overview

The FileSure-inspired checker is a client-side web application for batch validation and decoding of Indian Corporate Identity Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs). It separates presentation, domain validation, reference data and export logic. It is an independent assessment prototype, not an official MCA verification service.

## 2. Technology stack

| Technology | Responsibility |
|---|---|
| React 19 | Component-based interface |
| TypeScript 5.9 | Typed application and validation logic |
| Vite 7 | Development server and static production build |
| Tailwind CSS 4 | Styling and responsive layouts |
| Lucide React | Interface icons |
| Vitest 3 | Unit tests |
| Playwright | Browser end-to-end tests |
| ESLint | Static code quality checks |
| GitHub Actions | Continuous integration configuration |
| Vercel | Static hosting and Git-based deployment |

## 3. Logical architecture

The following diagram describes the logical responsibilities of the modules, rather than an exact runtime call graph.

```mermaid
flowchart TD
    U[User browser] --> I[React input panel]
    I --> B[Batch processing]
    B --> N[Input normalization]
    N --> C[Identifier classification]
    C --> V1[CIN validator]
    C --> V2[LLPIN validator]
    C --> E[Unrecognized identifier error]
    D[Local reference data] --> V1
    V1 --> R[Structured results]
    V2 --> R
    E --> R
    R --> S[Summary and result components]
    R --> X[CSV and TSV export]
```

## 4. Repository structure

```text
filesure-cin-llpin-checker/
├── .github/workflows/ci.yml
├── e2e/checker.spec.ts
├── public/favicon.svg
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   ├── components/
│   │   ├── BrandMark.tsx
│   │   ├── CinAnatomySection.tsx
│   │   ├── Footer.tsx
│   │   ├── Header.tsx
│   │   ├── InputPanel.tsx
│   │   ├── ResultDetail.tsx
│   │   ├── ResultsSection.tsx
│   │   └── SummaryCards.tsx
│   └── lib/mca/
│       ├── batch.ts
│       ├── classify.ts
│       ├── export.ts
│       ├── index.ts
│       ├── normalize.ts
│       ├── types.ts
│       ├── validator.test.ts
│       ├── data/
│       │   ├── companyTypes.ts
│       │   ├── nicCodes.ts
│       │   ├── samples.ts
│       │   └── states.ts
│       └── validators/
│           ├── cin.ts
│           └── llpin.ts
├── package.json
├── package-lock.json
├── playwright.config.ts
├── vite.config.ts
├── README.md
├── RESEARCH.md
└── ARCHITECTURE.md
```

## 5. Separation of responsibilities

| Module | Logical responsibility |
|---|---|
| `App.tsx`, `main.tsx` | Application composition and entry point |
| `components/` | Input, summaries, detailed results, navigation and educational content |
| `normalize.ts` | Input normalization |
| `classify.ts` | Identifier classification |
| `batch.ts` | Batch processing and result aggregation |
| `validators/cin.ts` | CIN-specific validation and decoding |
| `validators/llpin.ts` | LLPIN-specific format validation |
| `data/` | Local state, company type, industry and sample reference data |
| `types.ts` | Shared domain types |
| `index.ts` | Domain module entry point |
| `export.ts` | Tabular export functionality |

Keeping domain logic separate from React components supports independent testing and future rule changes without requiring a UI redesign.

## 6. Validation and data flow

1. Accept newline-separated identifiers, including mixed CINs and LLPINs.
2. Normalize letter case and surrounding whitespace; skip blank lines.
3. Classify identifiers and apply the appropriate validator.
4. Decode available segments and identify format errors or contextual warnings.
5. Preserve input ordering and identify duplicate entries.
6. Present summary counts, searchable and filterable results, and detailed explanations.
7. Allow users to copy results or export tabular data.

### CIN structure

Example: `L17110MH1973PLC019786`.

| Segment | Example | Meaning |
|---|---|---|
| 1 character | L | Listed indicator (U indicates unlisted) |
| 5 digits | 17110 | Industry classification code |
| 2 letters | MH | State or registration jurisdiction code |
| 4 digits | 1973 | Incorporation year |
| 3 letters | PLC | Company type code |
| 6 digits | 019786 | Registration number |

The checker provides segment-specific feedback, including incorrect length, invalid listing indicators and future incorporation years. Local reference mappings support decoding. Historical codes require care; the application distinguishes contextual warnings from structural errors. See [RESEARCH.md](RESEARCH.md) for domain research and mapping rationale.

### LLPIN structure

Example: `AAA-1234`. The format contains three letters, a hyphen and four digits. State, incorporation year, listing indicator and company-type code are not encoded in this identifier. The UI reports unavailable information rather than inventing it.

### Error handling

Invalid identifiers remain visible with explanations instead of stopping the entire batch. Duplicate identifiers can remain structurally valid while receiving a note. Lowercase normalization does not establish registration validity. A structurally valid identifier is not proof that an entity exists.

## 7. Privacy, security and design trade-offs

The application is designed to process identifiers locally in the browser. A dedicated API, database and authentication layer are unnecessary for structural validation. This reduces infrastructure complexity, network latency and exposure of pasted identifiers to a validation server. Hosting still involves ordinary web requests for application assets.

The export tests include protection against spreadsheet formula injection (CWE-1236) and CSV/TSV formatting checks. The application should not be treated as a security-audited service solely on the basis of these tests.

Local reference tables make validation deterministic and avoid live API dependencies. The trade-off is that mappings must be maintained and the application cannot confirm current MCA registration, legal status or live company records. Sample company names should not be interpreted as live lookup results.

## 8. Performance and scalability

Batch processing is performed in the browser, distributing computation across users rather than a central validation server. The local automated test run included processing 3,000 mixed identifiers. The production build reported approximately 95.33 KB of gzipped JavaScript. These observations are not a guarantee of performance for arbitrary batch sizes or low-powered mobile devices.

Potential future improvements include profiling large batches, virtualizing long result tables, and moving expensive processing to a Web Worker if measurements justify it.

## 9. Testing and quality assurance

| Layer | Evidence / purpose |
|---|---|
| Vitest | 31 tests passed in the observed local run; includes batch handling, filtering and export security |
| Playwright | Browser test suite present in `e2e/checker.spec.ts` |
| ESLint | Lint script configured |
| TypeScript | Type-check script configured |
| Vite build | Local production build succeeded in 1.68 seconds |
| GitHub Actions | CI workflow present; successful remote execution not yet confirmed |

Useful local verification commands:

```bash
npm ci
npm run lint
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

The browser test suite and CI should be checked independently before claiming all quality gates pass. Mobile layout and public access should also be verified against the deployed site.

## 10. Deployment architecture

```mermaid
flowchart LR
    A[Local development] --> B[Git commit and push]
    B --> C[GitHub main branch]
    C --> D[GitHub Actions CI]
    C --> E[Vercel build]
    E --> F[Static dist assets]
    F --> G[Public browser]
```

Vercel uses the Vite production build (`npm run build`) and serves the `dist` output. The install command should use automatic package-manager detection or a valid npm command, not the literal word `Default`. With the existing Git integration and production branch configured, future pushes can trigger redeployment without creating a new hosting project. CI is shown as a separate workflow; it is not assumed to block deployment.

## 11. Limitations and future evolution

- Format validation is distinct from authoritative MCA record verification.
- LLPINs do not encode the same metadata as CINs.
- Local reference data requires maintenance as classifications and jurisdictions evolve.
- A future live-record lookup feature would require an authorized data source, appropriate privacy controls and clear separation between decoded and verified information.
- Large-batch performance and accessibility should be evaluated on representative mobile and desktop devices.

## 12. Documentation scope

This document describes the observed project structure, package configuration, demonstrated behavior and local test/build results. It is a logical architecture description, not a line-by-line source audit. Exact internal call ordering, reference-table completeness, end-to-end test outcomes and current remote CI status should be verified against the repository before making stronger claims.
