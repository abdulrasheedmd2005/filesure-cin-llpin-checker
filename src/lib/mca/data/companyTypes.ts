export type EvidenceConfidence = 'primary' | 'secondary' | 'uncertain';

export interface CompanyTypeEntry {
  code: string;
  label: string;
  shortLabel: string;
  description: string;
  confidence: EvidenceConfidence;
  /** Earliest year this classification could normally appear (e.g., OPC from 2014). */
  introducedYear?: number;
  /** True if listing equity shares on a recognized Indian stock exchange contradicts this type. */
  cannotBeListed?: boolean;
  note?: string;
}

/**
 * MCA CIN 3-letter company ownership / registration type codes (positions 13–15).
 * Sources and evidence tiers documented in RESEARCH.md §4.6.
 */
export const COMPANY_TYPE_CODES: Readonly<Record<string, CompanyTypeEntry>> = {
  PTC: {
    code: 'PTC',
    label: 'Private Limited Company',
    shortLabel: 'Private Limited',
    description: 'Company limited by shares with restricted share transfer under Section 2(68) of the Companies Act, 2013.',
    confidence: 'primary',
    cannotBeListed: true,
    note: 'Private companies are prohibited from inviting the public to subscribe to securities.',
  },
  PLC: {
    code: 'PLC',
    label: 'Public Limited Company',
    shortLabel: 'Public Limited',
    description: 'Public company limited by shares; may be listed or unlisted.',
    confidence: 'primary',
  },
  OPC: {
    code: 'OPC',
    label: 'One Person Company',
    shortLabel: 'One Person Company',
    description: 'Private company with a single member introduced under the Companies Act, 2013 (effective 1 April 2014).',
    confidence: 'primary',
    introducedYear: 2014,
    cannotBeListed: true,
  },
  NPL: {
    code: 'NPL',
    label: 'Not-for-Profit License Company (Section 8)',
    shortLabel: 'Section 8 / Non-Profit',
    description: 'Charitable / non-profit company licensed under Section 8 of the Companies Act, 2013 (erstwhile Section 25 of the 1956 Act).',
    confidence: 'primary',
  },
  GOI: {
    code: 'GOI',
    label: 'Government of India Company',
    shortLabel: 'Central Govt. Company',
    description: 'Company owned or controlled by the Central Government (can be listed or unlisted, e.g., NTPC Limited).',
    confidence: 'primary',
  },
  SGC: {
    code: 'SGC',
    label: 'State Government Company',
    shortLabel: 'State Govt. Company',
    description: 'Company owned or controlled by a State Government.',
    confidence: 'secondary',
  },
  FTC: {
    code: 'FTC',
    label: 'Subsidiary of a Foreign Company',
    shortLabel: 'Foreign Subsidiary',
    description: 'Indian-incorporated subsidiary of a foreign company. Note: some foreign subsidiaries instead carry PTC.',
    confidence: 'secondary',
  },
  ULL: {
    code: 'ULL',
    label: 'Public Company with Unlimited Liability',
    shortLabel: 'Unlimited (Public)',
    description: 'Rare public company where members’ liability is unlimited.',
    confidence: 'secondary',
  },
  ULT: {
    code: 'ULT',
    label: 'Private Company with Unlimited Liability',
    shortLabel: 'Unlimited (Private)',
    description: 'Rare private company where members’ liability is unlimited.',
    confidence: 'secondary',
    cannotBeListed: true,
  },
  GAP: {
    code: 'GAP',
    label: 'General Association — Public',
    shortLabel: 'Guarantee / Assoc. (Public)',
    description: 'Public company limited by guarantee or association format documented in MCA secondary references.',
    confidence: 'secondary',
  },
  GAT: {
    code: 'GAT',
    label: 'General Association — Private',
    shortLabel: 'Guarantee / Assoc. (Private)',
    description: 'Private company limited by guarantee or association format documented in MCA secondary references.',
    confidence: 'secondary',
    cannotBeListed: true,
  },
  FLC: {
    code: 'FLC',
    label: 'Financial Lease Company (Public)',
    shortLabel: 'Financial Lease (Uncertain)',
    description: 'Cited in a few secondary guides as a financial leasing classification; not independently confirmed in primary MCA docs.',
    confidence: 'uncertain',
    note: 'Treat with caution and verify directly against MCA21 Master Data.',
  },
};

export function lookupCompanyType(code: string): CompanyTypeEntry | undefined {
  return COMPANY_TYPE_CODES[code.toUpperCase()];
}
