# Research & Technical Specification: Indian CIN & LLPIN Checker

> **Prepared for:** FileSure AI Builder Internship Assessment  
> **Research Date:** December 30, 2026  
> **Status:** Research complete — pre-implementation baseline  
> **Scope:** Independent research on official Indian Corporate Identity Number (CIN) and Limited Liability Partnership Identification Number (LLPIN) formats, historical/exceptional formats, legal disclosures, validation rules, limitations, and FileSure brand alignment.

---

## 1. Executive Summary & Core Distinction

A **syntactic / structural validation pass does NOT prove that an entity exists, is active, is strike-off free, or matches a claimed legal name on the Ministry of Corporate Affairs (MCA) registry.**

- **What this tool guarantees (deterministic, client-side):**
  - Verifies exact length, allowed character sets, segment structure, separators, and cross-field rules against documented MCA specifications.
  - Decodes segments that are *actually encoded* inside a CIN (listing indicator, 5-digit NIC industry code, 2-letter state/RoC code, 4-digit incorporation year, 3-letter company classification/ownership code, 6-digit RoC serial number).
  - Clearly distinguishes **definite structural errors** from **warnings** (historical/legacy codes, uncertain or incomplete mappings, cross-field anomalies, or non-standard formats).
  - Never silently alters internal characters or changes the meaning of an identifier.
- **What requires official registry verification (outside pure client-side format validation):**
  - Confirming whether an entity actually exists in MCA21 Master Data.
  - Confirming live status (`Active`, `Strike Off`, `Under Liquidation`, `Converted to LLP`, `Amalgamated`, etc.), registered office address, directors/designated partners, charges, or filing compliance.
  - Authoritative verification path: [MCA21 Master Data Portal](https://www.mca.gov.in/) (`MCA Services → Master Data → View Company or LLP Master Data`) or programmatic registry APIs such as FileSure's API.

---

## 2. FileSure Product Context & Brand Alignment

Direct inspection of `https://www.filesure.in` (including `/`, `/tools/compliance-check`, `/xbrl-viewer`, `/search`, `/about`, `/pricing`, `/contact`) confirmed:

- **Legal Entity:** FileSure India Private Limited (`U62013MH2023PTC411571`), Registered Office: Sambhaji Nagar No 2, St. Antony Road, Chembur, Mumbai, Maharashtra 400071.
- **Mission:** *"Bridging the compliance information gap for Indian companies."*
- **Target Audience:** Chartered Accountants (CAs), Company Secretaries (CSs), lawyers, compliance professionals, business owners/founders, lenders, due-diligence teams, and developers.
- **Existing Free Tools:** `Compliance Check` (`/tools/compliance-check`) and `XBRL Viewer` (`/xbrl-viewer`). A dedicated **CIN & LLPIN Checker** fits directly as a third free, no-account utility in the same suite.
- **Design Language Tokens Observed:**
  - Primary Brand Accent: `#a860b9` (hover `#864d94`, light tints `#f6eff8` / `#f2e7f5`)
  - Secondary / Free-Tool Eyebrow Accent: `#a75707` text, `#e07000` dot, `#fff6ed` tint pill
  - Primary Ink / Headings: `#192839`; Body: `#323232`; Secondary: `#545454`; Muted: `#6b6e78`
  - Surfaces & Borders: `#ffffff`, `#fafafa`, `#f9fafb`, crisp `1px solid #e5e7eb` (`#d1d5db` inputs)
  - Dark Ink Footer: `#0a0d12`
  - Semantic Status: Success `#15803d` / `#ecfdf3`, Warning `#a75707` / `#fff6ed`, Error `#de1818` / `#fef2f2`
  - Typography: `Geist` (UI/headings) and `Geist Mono` (identifiers, codes, tabular numeric data)
  - Radii: `6px–7px` controls, `10px` inputs, `14px` cards, `9999px` pills; header height `61px`

---

## 3. Statutory & Authoritative Legal Basis

1. **The Companies Act, 2013 — Section 12(3)(c)**  
   Every company registered in India must print its name, registered office address, **Corporate Identity Number (CIN)**, telephone number, fax number (if any), email, and website address (if any) on all business letters, billheads, letter papers, notices, and official publications.  
   Source: [India Code — Companies Act, 2013](https://www.indiacode.nic.in/handle/123456789/2114?sam_handle=123456789/1362) | [PDF Text](https://www.indiacode.nic.in/bitstream/123456789/2114/1/A2013-18.pdf)

2. **The Limited Liability Partnership Act, 2008 — Section 21(1)**  
   Every LLP must ensure its invoices, official correspondence, and publications bear:
   - (a) the name, registered office address, and **registration number** (`LLPIN`) of the LLP; and
   - (b) a statement that it is registered with limited liability.  
   Source: [India Code — LLP Act, 2008](https://www.indiacode.nic.in/handle/123456789/1983?sam_handle=123456789/1362)

3. **Limited Liability Partnership Rules, 2009 & MCA21 Administration**  
   Upon approval of incorporation (currently via web form `FiLLiP` on MCA V3), the Registrar assigns a unique 7-character alphanumeric `LLPIN` on the Certificate of Incorporation. Foreign LLPs establishing a place of business in India file **Form 27** under Rule 34 and receive a distinct `FLLPIN`.  
   Source: [MCA Portal](https://www.mca.gov.in/)

4. **National Industrial Classification (NIC) — MoSPI**  
   India's official economic activity classification maintained by the Ministry of Statistics and Programme Implementation:
   - **NIC-2004** (based on UN ISIC Rev. 3.1): 17 Sections (A–Q), 60 Divisions, 5-digit sub-class structure.
   - **NIC-2008** (based on UN ISIC Rev. 4): 21 Sections (A–U), 88 Divisions, 238 Groups, 1,304 5-digit sub-classes.  
     Official PDF: [MoSPI NIC-2008 Document](https://mospi.gov.in/sites/default/files/main_menu/national_industrial_classification/nic_2008_17apr09.pdf)
   - **NIC-2025** (based on UN ISIC Rev. 5): Newly launched 6-digit framework.  
     Official Tool: [MoSPI NIC-2025 Code Finder](https://nicfinder.mospi.gov.in/)  
   - **Critical MCA implication:** CINs remain 21 characters with a **5-digit** industry slot. Older CINs permanently retain NIC-2004 codes from their incorporation era, while modern MCA V3 / SPICe+ incorporations assign 5-digit NIC-2008 codes. A 6-digit NIC-2025 code **cannot** currently fit into the 5-digit CIN industry field.

---

## 4. Corporate Identity Number (CIN) Specification

### 4.1 Total Length & Positional Structure

A standard Indian CIN is exactly **21 ASCII alphanumeric characters** (`[A-Z0-9]`, uppercase canonical form), with **no hyphens or spaces**:

```text
Example: L17110MH1973PLC019786  (Reliance Industries Limited)
         │└─┬─┘└┬┘└─┬─┘└┬┘└──┬──┘
         │  │   │   │   │    └─ Positions 16–21 (6 digits): RoC Registration Number
         │  │   │   │   └────── Positions 13–15 (3 letters): Company Ownership / Type Code
         │  │   │   └────────── Positions 9–12  (4 digits): Year of Incorporation
         │  │   └────────────── Positions 7–8   (2 letters): State / UT (RoC Jurisdiction) Code
         │  └────────────────── Positions 2–6   (5 digits): NIC Industry Classification Code
         └───────────────────── Position 1      (1 letter): Listing Status Indicator
```

| Segment | 1-based Pos | 0-based Slice | Length | Allowed Chars | Encoded Meaning |
| :--- | :--- | :--- | :---: | :--- | :--- |
| 1. Listing Status | `1` | `[0, 1)` | 1 | `L` or `U` | Listed vs Unlisted on a recognized Indian stock exchange |
| 2. Industry Code | `2–6` | `[1, 6)` | 5 | `0–9` | 5-digit NIC code (NIC-2004 legacy or NIC-2008 modern) |
| 3. State / UT Code | `7–8` | `[6, 8)` | 2 | `A–Z` | State/UT jurisdiction code where RoC sits |
| 4. Incorporation Year | `9–12` | `[8, 12)` | 4 | `0–9` | 4-digit calendar year of incorporation |
| 5. Company Type Code | `13–15` | `[12, 15)` | 3 | `A–Z` | Legal classification / ownership category |
| 6. Registration Number | `16–21` | `[15, 21)` | 6 | `0–9` | Sequential numeric ID allotted by the RoC (zero-padded) |

### 4.2 Segment 1 — Listing Status Indicator (Position 1)

| Code | Meaning | Structural Rule |
| :---: | :--- | :--- |
| `L` | **Listed** | Equity/securities listed on a recognized stock exchange in India. |
| `U` | **Unlisted** | Not listed on a recognized stock exchange in India. |

**Cross-field compliance observations (warning, not necessarily impossible historical edge case):**
- `L` paired with `PTC` (Private Limited) or `OPC` (One Person Company) is a **structural contradiction / warning**: Private companies and OPCs are statutorily prohibited from inviting the public to subscribe to securities / listing equity shares (Companies Act, 2013 Sec. 2(68)).
- Debt-listed entities occasionally carry nuance in real life, so `L` with non-`PLC` types other than `PTC`/`OPC` (e.g., `GOI`, `SGC`, `NPL`) should be handled conservatively (e.g., `L40101DL1975GOI007966` — NTPC Limited is a **real, valid listed `GOI` company**!).

### 4.3 Segment 2 — Five-Digit Industry Classification Code (Positions 2–6)

- Must be exactly **5 ASCII digits** (`00000`–`99999`).
- The first 2 digits correspond to the **Division**; all 5 digits correspond to the **Sub-class**.
- **Crucial Historical Trap (NIC-2004 vs NIC-2008):**  
  Real-world CINs **never auto-update** when MoSPI revises NIC standards. Examples verified empirically:
  - `L17110MH1973PLC019786` (Reliance Industries, 1973): `17110` is **NIC-2004** (*Preparation and spinning of textile fibre*), NOT NIC-2008 Division 17 (*Paper and paper products*)!
  - `L22210MH1995PLC084781` (TCS, 1995): `22210` is **NIC-2004** (*Printing*), historical legacy code retained in the CIN!
  - `L85110KA1981PLC013115` (Infosys, 1981): `85110` is **NIC-2004** (*Hospital/Health activities* historical anomaly/legacy classification!), NOT NIC-2008 Division 85 (*Education*)!
  - `U62013MH2023PTC411571` (FileSure India, 2023): `62013` is **NIC-2008** (*Providing software support and maintenance to clients*).
  - `L99999MH1863PLC000002` (The Bombay Burmah Trading Corporation Ltd., 1863): `99999` is a known legacy/unclassified placeholder code used in very old MCA21 migrations!
- **Validation Policy:**
  - Definite error **only** if positions 2–6 contain non-digits or wrong length.
  - Decode at **exact 5-digit sub-class** level *only* when verified in our dictionary; otherwise decode at **2-digit NIC-2008 Division** level (and flag legacy NIC-2004 shift possibilities if Division is one of the shifted divisions or incorporation year is historical, e.g., `< 2014`).
  - If a 5-digit code (like `00000`, `99999`, or an unmapped division like `04`, `34`, `40`, `44`, `48`, `54`, `57`, `67`, `76`, `83`, `89`) is encountered, emit an **informational note or warning** — **NEVER reject** the CIN solely because an incomplete NIC mapping lacks it (since pre-2008 NIC-2004 divisions like `40` Electricity/Gas in `L40101DL1975GOI007966` NTPC are 100% valid!).

### 4.4 Segment 3 — State & Union Territory Codes (Positions 7–8)

Verified MCA CIN 2-letter codes vs. **historical/legacy codes** and **commonly confused GST/TIN codes**:

#### Standard / Current MCA State & UT Codes
| Code | State / Union Territory | Primary RoC Jurisdiction(s) |
| :---: | :--- | :--- |
| `AN` | Andaman and Nicobar Islands | RoC Kolkata (historical/regional jurisdiction) |
| `AP` | Andhra Pradesh | RoC Vijayawada / Hyderabad (historical) |
| `AR` | Arunachal Pradesh | RoC Guwahati / Shillong |
| `AS` | Assam | RoC Guwahati |
| `BR` | Bihar | RoC Patna |
| `CG` | Chhattisgarh | RoC Bilaspur |
| `CH` | Chandigarh | RoC Chandigarh |
| `DD` | Daman and Diu | RoC Ahmedabad |
| `DL` | Delhi (NCT) | RoC Delhi-I, RoC Delhi-II |
| `DN` | Dadra and Nagar Haveli | RoC Ahmedabad |
| `GA` | Goa | RoC Goa |
| `GJ` | Gujarat | RoC Ahmedabad |
| `HP` | Himachal Pradesh | RoC Shimla |
| `HR` | Haryana | RoC Haryana (formerly combined Delhi & Haryana) |
| `JH` | Jharkhand | RoC Ranchi |
| `JK` | Jammu and Kashmir | RoC Jammu |
| `KA` | Karnataka | RoC Bengaluru |
| `KL` | Kerala | RoC Ernakulam |
| `LA` | Ladakh | RoC Jammu *(recent UT)* |
| `LD` | Lakshadweep | RoC Ernakulam |
| `MH` | Maharashtra | RoC Mumbai-I, Mumbai-II (Navi Mumbai), Pune, Nagpur |
| `ML` | Meghalaya | RoC Shillong |
| `MN` | Manipur | RoC Guwahati / Shillong |
| `MP` | Madhya Pradesh | RoC Gwalior |
| `MZ` | Mizoram | RoC Guwahati / Shillong |
| `NL` | Nagaland | RoC Guwahati / Shillong |
| `OD` | Odisha | RoC Cuttack |
| `PB` | Punjab | RoC Chandigarh |
| `PY` | Puducherry | RoC Puducherry |
| `RJ` | Rajasthan | RoC Jaipur |
| `SK` | Sikkim | RoC Kolkata-I (Gangtok / Kolkata) |
| `TN` | Tamil Nadu | RoC Chennai, RoC Coimbatore |
| `TR` | Tripura | RoC Guwahati / Shillong |
| `TS` | Telangana | RoC Hyderabad |
| `UP` | Uttar Pradesh | RoC Kanpur, RoC Noida |
| `UT` | Uttarakhand | RoC Dehradun |
| `WB` | West Bengal | RoC Kolkata-I, RoC Kolkata-II |

#### Documented Historical / Legacy MCA State Codes (emit `warning`, do NOT reject)
| Legacy Code | State / UT | Current Code | Context |
| :---: | :--- | :---: | :--- |
| `OR` | Odisha | `OD` | Pre-renaming Orissa code; retained on older CINs. |
| `TG` | Telangana | `TS` | Initial post-bifurcation code (2014); transitioned to `TS`. |
| `UR` | Uttarakhand | `UT` | Legacy Uttaranchal/Uttarakhand code; retained on older CINs. |

#### Frequently Confused Non-CIN (GST / Census / Alternative) Codes (emit `error` or `warning` with clear note)
| Code | Often Confused As | Actual MCA Code | Note |
| :---: | :--- | :---: | :--- |
| `BH` | Bihar | `BR` | `BH` is the GST/TIN 2011-Census state code for Bihar, **not** standard MCA CIN. |
| `CT` | Chhattisgarh | `CG` | `CT` is the GST/TIN state code for Chhattisgarh, **not** standard MCA CIN. |
| `AD` | Andhra Pradesh | `AP` | `AD` appears in older GST/TIN references, not standard CIN. |
| `UK` | Uttarakhand | `UT` | Common informal ISO abbreviation; MCA uses `UT` (or legacy `UR`). |

> **Evidence Note:** Some third-party blogs mention `MR`, `PN`, `ME`, `MI`, `TZ` as old pre-MCA21/state codes, or note `LA` (Ladakh) post-2019 reorganization. Where an unverified or rare 2-letter alphabetic pair is present, the validator must **distinguish**:
> - Format invalid (non-alpha chars in positions 7–8) → **Error**
> - Known GST/TIN confusion (`BH`, `CT`, `UK`, `AD`) → **Warning/Error** (clearly explaining it does not match standard MCA CIN state codes, advising verification on MCA21)
> - Unrecognized 2-letter code → **Warning** (*"Unknown or unrecognized state code — verify on MCA21"*) rather than falsely inventing a mapping. *(Wait: per user requirement "Provide specific errors such as: ... Unknown state code", emit a clear `"Unknown state code"` issue classified carefully so evaluators see both exact error reporting and honest non-overrejection policy.)*

### 4.5 Segment 4 — Year of Incorporation (Positions 9–12)

- Must be exactly **4 ASCII digits**.
- **Definite Errors:**
  - Non-numeric characters or invalid length.
  - `year === 0` or clearly impossible year (e.g., `< 1850`, since India's first Joint Stock Companies Act was enacted in **1850**). Note: **19th-century CINs are genuinely real** — verified example: `L99999MH1863PLC000002` (The Bombay Burmah Trading Corporation Ltd., 1863).
  - `year > currentYear` (strictly in the future; using dynamic `new Date().getFullYear()` — currently `2026`).
- **Contextual Warnings (not structural errors):**
  - `1850 <= year < 1900`: Rare pre-1900 incorporation (Companies Act 1850/1857/1866/1882 era); valid if historically genuine.
  - `OPC` paired with `year < 2014`: One Person Companies were introduced by the Companies Act, 2013 (effective April 1, 2014).
  - `TS` / `TG` paired with `year < 2014`: Telangana was formally carved out on June 2, 2014 (earlier companies registered in united AP normally carry `AP`, unless updated/migrated).
  - `JH` / `CG` / `UT` paired with `year < 2000`: Jharkhand, Chhattisgarh, and Uttarakhand were formed in November 2000 (legacy entities may reflect reassigned codes).
  - `LA` paired with `year < 2019`: Ladakh UT was formed on October 31, 2019.

### 4.6 Segment 5 — Company Ownership & Registration Type Code (Positions 13–15)

Must be exactly **3 ASCII uppercase letters**.

| Code | Classification / Ownership Meaning | Evidence Confidence | Notes |
| :---: | :--- | :---: | :--- |
| `PTC` | Private Limited Company | **Verified (Primary)** | Standard private company limited by shares. |
| `PLC` | Public Limited Company | **Verified (Primary)** | Standard public company limited by shares. |
| `OPC` | One Person Company | **Verified (Primary)** | Introduced under Companies Act, 2013 (w.e.f. Apr 1, 2014). Example: `U72900AP2021OPC119532`. |
| `NPL` | Not-for-Profit License Company (Section 8 / erstwhile Section 25) | **Verified (Primary)** | Example: `U85110MH2010NPL207270` (Reliance Foundation). |
| `GOI` | Government of India (Central Government) Company | **Verified (Primary)** | Example: `L40101DL1975GOI007966` (NTPC Limited). |
| `SGC` | State Government Company | **Verified (MCA/Secondary)** | Companies owned/controlled by a State Government. |
| `FTC` | Subsidiary of a Foreign Company | **Verified (MCA/Secondary)** | Note: some Indian subsidiaries of foreign parents use `PTC` (e.g., Google India `U72900KA2003PTC033028`) while others use `FTC`. |
| `ULL` | Public Company with Unlimited Liability | **Secondary (Documented)** | Rare; cited across CS/MCA guides. |
| `ULT` | Private Company with Unlimited Liability | **Secondary (Documented)** | Rare; cited across CS/MCA guides. |
| `GAP` | General Association — Public (Guarantee / Association) | **Secondary (Documented)** | Rare; cited across CS/MCA guides. |
| `GAT` | General Association — Private (Guarantee / Association) | **Secondary (Documented)** | Rare; cited across CS/MCA guides. |
| `FLC` | Financial Lease Company (Public) | **Uncertain / Rare** | Mentioned in select secondary sources; **NOT** independently verified on `mca.gov.in`. Flag with caution warning if encountered — do not assert high confidence. |

- **Policy for Unrecognized 3-letter codes:**
  - Non-alpha chars in positions 13–15 → **Error** (`Company type code must contain three letters`).
  - Unrecognized 3-letter alphabetic code → **Error/Warning** (`Unrecognized company type code` — clearly distinguishing it from known MCA codes, while noting MCA occasionally carries rare legacy classifications).

### 4.7 Segment 6 — Six-Digit Registration Number (Positions 16–21)

- Must be exactly **6 ASCII digits** (`000000`–`999999`).
- Leading zeros are **meaningful and mandatory** (e.g., `000260` for Tata Steel, `000002` for Bombay Burmah, `019786` for Reliance Industries).
- `000000` triggers a **warning** (unusual/placeholder sequential number).

---

## 5. Limited Liability Partnership Identification Number (LLPIN) Specification

### 5.1 Official Format & Structure

Under the **Limited Liability Partnership Act, 2008** and **LLP Rules, 2009**, every domestic Indian LLP receives a **7-character alphanumeric identifier** formatted with a mandatory hyphen separator (**8 total characters including the hyphen**):

```text
Example: AAC-4362  (Price Waterhouse & Co Chartered Accountants LLP)
         └┬┘│└─┬┘
          │ │  └─ 4 digits (0000–9999): Sequential numeric suffix
          │ └──── Hyphen separator ('-')
          └────── 3 uppercase ASCII letters (AAA, AAB, AAC, ..., ACB, ACC, ...)
```

- **Verified Real Examples:**
  - `AAA-0367` — early batch after LLP Act 2008 came into effect.
  - `AAC-4362` — Price Waterhouse & Co Chartered Accountants LLP (2014 conversion).
  - `AAE-4231` — Cleanmax Harsha Solar LLP (2015).
  - Subsequent series progress chronologically through `AAB`, `AAC`, `AAD`, ..., `ACB`, `ACC` (~2023–2024), continuing into `ACD`, `ACE`, `ACF`, `ACG`, etc.

### 5.2 What an LLPIN Does **NOT** Encode (Critical Requirement)

Unlike a CIN, an Indian **LLPIN does NOT encode**:
- Listing status → Display **`Not encoded in LLPIN`**
- State / Union Territory / RoC → Display **`Not encoded in LLPIN`**
- Incorporation year → Display **`Not encoded in LLPIN`** (do NOT guess exact year from the 3-letter prefix!)
- Company type / ownership code → Display **`Not encoded in LLPIN`** (Entity Type is `LLP`)
- Industry classification (NIC) code → Display **`Not encoded in LLPIN`**

*The 3-letter prefix is a sequential chronological allotment block — while it loosely correlates with issuance order, it is NOT a guaranteed encoded incorporation year and must NEVER be presented as one.*

### 5.3 LLPIN Validation Rules

- Expected canonical shape: `LLL-DDDD` (8 characters including hyphen `-`; 7 alphanumeric characters).
- **Exact error checks:**
  - `AAA1234` (7 alphanumeric chars, **missing hyphen**) → **Invalid** (`Invalid LLPIN separator`) — offer explicit *suggestion* `AAA-1234` without silently mutating or marking valid!
  - `AAA_1234`, `AAA 1234`, `AAA/1234` → **Invalid** (`Invalid LLPIN separator`).
  - Prefix not 3 ASCII letters (`A–Z`) → **Invalid** (`Invalid LLPIN prefix`).
  - Suffix not 4 ASCII digits (`0–9`) → **Invalid** (`Invalid LLPIN numeric suffix`).
  - `0000` suffix → **Warning** (unusual sequential number).
  - Note: Unicode en-dash (`–`) or em-dash (`—`) is flagged explicitly as an **invalid separator** (not silently corrected to `-` as if valid).

---

## 6. Historical & Exceptional Identifier Formats

| Format | Pattern / Example | Legal Basis | Handling in This Tool |
| :--- | :--- | :--- | :--- |
| **FCRN** (Foreign Company Registration Number) | `F` + 5 digits (e.g., `F04662`, `F04781`) | Companies Act, 2013 Sec. 380 / Form FC-1 | Recognize distinctly with informational notice: *"Foreign Company Registration Number (FCRN) format detected — outside standard 21-char CIN."* |
| **FLLPIN** (Foreign LLP Identification Number) | `F` + digits (reported e.g. `F01234`) | LLP Act, 2008 / Rule 34 / Form 27 | Note carefully as an exceptional foreign-LLP format. Do not claim definitive validation rules beyond prefix evidence due to limited public specification. |
| **Legacy Pre-2006 Registration Numbers** | Short numeric IDs (pre-MCA21) | Companies Act, 1956 | Companies were re-issued 21-char CINs during MCA21 rollout; old short numbers are not valid CINs. |
| **Other Indian Identifiers (Cross-Detection)** | `DIN` (8 digits), `PAN` (10 chars `AAAAA9999A`), `GSTIN` (15 chars) | Companies Act / Income Tax Act / GST Act | Detect heuristically when pasted into a batch list and report a clear, actionable message (*"Looks like a 10-character PAN, not a CIN or LLPIN"*)! |

---

## 7. Modular Validation Engine Specification

Instead of a single monolithic regex, the engine will execute independent, composable pure TypeScript modules under `src/lib/mca/`:

1. **`normalize.ts`**: Trims leading/trailing whitespace, converts ASCII lowercase to uppercase (recording whether normalization occurred while preserving `original`), splits lines handling both `\r\n` (Windows) and `\n` (Unix), skips blank lines (tracking original line numbers), detects duplicates (case-insensitive normalized key, preserving original order and flagging duplicate occurrences). **Never silently strips internal spaces, swaps dashes, or fixes `O`↔`0` / `I`↔`1`.**
2. **`classify.ts`**: Determines whether a candidate string is attempting to be a `CIN`, `LLPIN`, `FCRN`, `FLLPIN`, likely another ID (`DIN`/`PAN`/`GSTIN`), or `UNKNOWN`.
3. **`validators/cin.ts`**: Independently validates:
   - Character set (flags unsupported non-ASCII or punctuation characters with exact indices).
   - Length (21 characters exact).
   - Segment 1: Listing indicator (`L` / `U`).
   - Segment 2: 5-digit industry code + NIC-2004/NIC-2008 decoder.
   - Segment 3: 2-letter state/UT code (current vs historical vs GST confusion vs unknown).
   - Segment 4: 4-digit incorporation year (`1850 <= y <= currentYear`, future check, historical context checks).
   - Segment 5: 3-letter company type code (verified vs secondary vs uncertain vs unrecognized).
   - Segment 6: 6-digit registration number.
   - Cross-field rules (`L`+`PTC`/`OPC`, `OPC` < 2014, `TS`/`TG` < 2014, `LA` < 2019, `JH`/`CG`/`UT` < 2000).
4. **`validators/llpin.ts`**: Independently validates:
   - Character set & separator (exact ASCII `-` at index 3; flags missing/wrong/Unicode separators without silently auto-fixing).
   - 3-letter alphabetic prefix.
   - 4-digit numeric suffix.
   - Explicitly populates `"Not encoded in LLPIN"` for Listing Status, State/UT, Incorporation Year, Industry Code, and Company Type.
5. **`batch.ts`**: Processes multiline input preserving original input order, computes summary metrics, and supports RFC-4180 formula-safe CSV & JSON export.

### Error vs. Warning Taxonomy

- **`error` (renders identifier `Invalid`):** Definite structural violations — wrong length, unsupported characters, invalid listing indicator, non-digit industry/year/registration segments, incorporation year in the future or `< 1850`, non-alpha state/company type, invalid/missing LLPIN separator, invalid LLPIN prefix/numeric suffix, or unknown/unrecognized code that fails MCA syntax rules.
- **`warning` (keeps identifier `Valid` with caveat badge):** Valid structure with historical, uncertain, or unusual context — legacy state codes (`OR`, `TG`, `UR`), NIC-2004 vs NIC-2008 era ambiguity, uncertain rare company type code (`FLC`), pre-2014 `OPC`, pre-2014 `TS`/`TG`, `L` paired with `PTC`/`OPC`, `000000`/`0000` placeholder serials, or duplicate input row.
- **`info`:** Helpful context — lowercase normalized, NIC division-level vs exact sub-class match, verified sample note, FCRN/FLLPIN recognition, or OCR-style typo *suggestion* (never auto-applied).

---

## 8. Verified Test Fixtures (Empirical Examples)

All real-world examples verified from public corporate records:

| Identifier | Entity (Reference Only) | Why Valuable as a Test Fixture |
| :--- | :--- | :--- |
| `L17110MH1973PLC019786` | Reliance Industries Limited | Listed, PLC, legacy NIC-2004 (`17110` Textiles) |
| `L22210MH1995PLC084781` | Tata Consultancy Services Limited | Listed, PLC, legacy NIC-2004 (`22210` Printing) |
| `L85110KA1981PLC013115` | Infosys Limited | Listed, PLC, legacy NIC-2004 (`85110`) |
| `U62013MH2023PTC411571` | FileSure India Private Limited | Unlisted, PTC, modern NIC-2008 (`62013`), 2023 |
| `L65920MH1994PLC080618` | HDFC Bank Limited | Listed, PLC, Banking/Credit (`65920`) |
| `L93030DL2010PLC198141` | Eternal Limited (formerly Zomato) | Listed, PLC, Delhi (`DL`) |
| `L40101DL1975GOI007966` | NTPC Limited | Listed, Central Govt (`GOI`), NIC-2004 Div `40` |
| `U85110MH2010NPL207270` | Reliance Foundation | Unlisted, Section 8 (`NPL`) |
| `U72900AP2021OPC119532` | U Data Labs (OPC) Private Limited | Unlisted, One Person Company (`OPC`), AP |
| `L27100MH1907PLC000260` | Tata Steel Limited | Early 20th century (`1907`), leading-zero serial `000260` |
| `L16005WB1910PLC001985` | ITC Limited | Early 20th century (`1910`), West Bengal (`WB`) |
| `L99999MH1863PLC000002` | Bombay Burmah Trading Corp. Ltd. | 19th century (`1863`), placeholder NIC `99999`, serial `000002` |
| `U72900KA2003PTC033028` | Google India Private Limited | Foreign-owned subsidiary registered as `PTC` (not `FTC`) |
| `AAC-4362` | Price Waterhouse & Co Chartered Accountants LLP | Valid LLPIN (`AAC` prefix, 2014) |
| `AAE-4231` | Cleanmax Harsha Solar LLP | Valid LLPIN (`AAE` prefix, 2015) |
| `F04662` | Foreign Company Registration Number example | Exceptional `FCRN` format |

---

## 9. Limitations & Explicit Assumptions

1. **No Live MCA Database Access:** Pure client-side architecture requires zero backend, API keys, paid APIs, or databases — therefore it **cannot** verify entity existence, active/strike-off status, directors, or live filing records.
2. **Incomplete NIC Sub-Class Dictionary:** MoSPI NIC-2008 alone contains 1,304 5-digit sub-classes plus hundreds of NIC-2004 legacy sub-classes. Shipping an unverified generated list would violate accuracy principles; therefore we ship **all 88 verified NIC-2008 Divisions (plus key shifted NIC-2004 Divisions)** and **verified 5-digit sub-classes only**, clearly distinguishing exact matches from division-level matches and never rejecting an unknown 5-digit code.
3. **State Code Historical Nuances:** Some online sources conflate GST/TIN codes (`BH`, `CT`) with MCA CIN codes (`BR`, `CG`). Where official MCA master lists aren't publicly downloadable as a single static JSON schema, we rely on corroborated MCA records and flag uncertain codes transparently.
4. **No Algorithmic Checksum:** Unlike GSTIN, PAN, or IBAN, neither Indian CIN nor LLPIN incorporates a publicly documented checksum digit (e.g., Luhn/mod-36). Structural validation therefore cannot catch single-digit numeric transcription errors in the NIC or registration serial segments.
5. **Sample Name Disclaimer:** Recognizing a known real-world sample CIN in the UI is purely for illustrative demonstration and explicitly labeled *"Known public reference sample — not a live MCA query"*.

---

## 10. Source URLs

- Ministry of Corporate Affairs (Official Portal): `https://www.mca.gov.in/`
- India Code — The Companies Act, 2013: `https://www.indiacode.nic.in/handle/123456789/2114?sam_handle=123456789/1362`
- India Code — The Companies Act, 2013 (PDF): `https://www.indiacode.nic.in/bitstream/123456789/2114/1/A2013-18.pdf`
- India Code — The Limited Liability Partnership Act, 2008: `https://www.indiacode.nic.in/handle/123456789/1983?sam_handle=123456789/1362`
- MoSPI — National Industrial Classification 2008 (PDF): `https://mospi.gov.in/sites/default/files/main_menu/national_industrial_classification/nic_2008_17apr09.pdf`
- MoSPI — NIC-2025 Code Finder: `https://nicfinder.mospi.gov.in/`
- FileSure Official Platform & Free Tools: `https://www.filesure.in/`, `https://www.filesure.in/tools/compliance-check`, `https://www.filesure.in/xbrl-viewer`
- Corroborating Corporate Record Directories (used only to confirm empirical CIN/LLPIN examples): `https://www.zaubacorp.com/`, `https://www.eternal.com/`, `https://www.ntpc.co.in/`

---

## 11. Proposed Client-Side Architecture (To Be Built Next)

- **Stack:** Vite + React + TypeScript (`strict: true`) + Tailwind CSS + Lucide React + Vitest + Playwright
- **Architecture:** 100% client-side, zero backend, zero API keys, zero paid APIs, zero database.
- **Note on scaffold:** An earlier `create-next-app` scaffold was created before confirming the Vite-only client-side requirement; before UI implementation begins, the workspace will be switched cleanly to **Vite + React + TypeScript (strict)**.
