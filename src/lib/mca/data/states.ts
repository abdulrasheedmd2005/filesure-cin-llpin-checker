export interface StateCodeEntry {
  code: string;
  name: string;
  roc: string;
  status: 'current' | 'legacy';
  replacedBy?: string;
  note?: string;
  /** Year from which this state/UT formally existed as a distinct jurisdiction, if relevant. */
  formedYear?: number;
}

export interface ConfusedStateCodeEntry {
  code: string;
  confusedWith: string;
  actualMcaCode: string;
  explanation: string;
}

/**
 * Verified MCA CIN 2-letter State / Union Territory codes (positions 7–8).
 * Sources documented in RESEARCH.md §4.4.
 *
 * IMPORTANT: Canonical MCA codes for Bihar and Chhattisgarh are BR and CG respectively
 * (not GST/TIN codes BH and CT). Historical MCA codes OR, TG, and UR are mapped separately
 * under LEGACY_STATE_CODES so they produce warnings rather than hard errors.
 */
export const CURRENT_STATE_CODES: Readonly<Record<string, StateCodeEntry>> = {
  AN: { code: 'AN', name: 'Andaman and Nicobar Islands', roc: 'RoC Kolkata (regional jurisdiction)', status: 'current' },
  AP: { code: 'AP', name: 'Andhra Pradesh', roc: 'RoC Vijayawada (earlier RoC Hyderabad)', status: 'current' },
  AR: { code: 'AR', name: 'Arunachal Pradesh', roc: 'RoC Guwahati / Shillong', status: 'current' },
  AS: { code: 'AS', name: 'Assam', roc: 'RoC Guwahati', status: 'current' },
  BR: { code: 'BR', name: 'Bihar', roc: 'RoC Patna', status: 'current' },
  CG: { code: 'CG', name: 'Chhattisgarh', roc: 'RoC Bilaspur', status: 'current', formedYear: 2000 },
  CH: { code: 'CH', name: 'Chandigarh', roc: 'RoC Chandigarh', status: 'current' },
  DD: { code: 'DD', name: 'Daman and Diu', roc: 'RoC Ahmedabad', status: 'current' },
  DL: { code: 'DL', name: 'Delhi (NCT)', roc: 'RoC Delhi-I / RoC Delhi-II', status: 'current' },
  DN: { code: 'DN', name: 'Dadra and Nagar Haveli', roc: 'RoC Ahmedabad', status: 'current' },
  GA: { code: 'GA', name: 'Goa', roc: 'RoC Goa', status: 'current' },
  GJ: { code: 'GJ', name: 'Gujarat', roc: 'RoC Ahmedabad', status: 'current' },
  HP: { code: 'HP', name: 'Himachal Pradesh', roc: 'RoC Shimla', status: 'current' },
  HR: { code: 'HR', name: 'Haryana', roc: 'RoC Haryana (earlier combined Delhi & Haryana)', status: 'current' },
  JH: { code: 'JH', name: 'Jharkhand', roc: 'RoC Ranchi', status: 'current', formedYear: 2000 },
  JK: { code: 'JK', name: 'Jammu and Kashmir', roc: 'RoC Jammu', status: 'current' },
  KA: { code: 'KA', name: 'Karnataka', roc: 'RoC Bengaluru', status: 'current' },
  KL: { code: 'KL', name: 'Kerala', roc: 'RoC Ernakulam', status: 'current' },
  LA: { code: 'LA', name: 'Ladakh', roc: 'RoC Jammu', status: 'current', formedYear: 2019, note: 'Union Territory constituted effective 31 October 2019.' },
  LD: { code: 'LD', name: 'Lakshadweep', roc: 'RoC Ernakulam', status: 'current' },
  MH: { code: 'MH', name: 'Maharashtra', roc: 'RoC Mumbai-I / Mumbai-II / Pune / Nagpur', status: 'current' },
  ML: { code: 'ML', name: 'Meghalaya', roc: 'RoC Shillong', status: 'current' },
  MN: { code: 'MN', name: 'Manipur', roc: 'RoC Guwahati / Shillong', status: 'current' },
  MP: { code: 'MP', name: 'Madhya Pradesh', roc: 'RoC Gwalior', status: 'current' },
  MZ: { code: 'MZ', name: 'Mizoram', roc: 'RoC Guwahati / Shillong', status: 'current' },
  NL: { code: 'NL', name: 'Nagaland', roc: 'RoC Guwahati / Shillong', status: 'current' },
  OD: { code: 'OD', name: 'Odisha', roc: 'RoC Cuttack', status: 'current', note: 'Updated code replacing historical OR on newer filings.' },
  PB: { code: 'PB', name: 'Punjab', roc: 'RoC Chandigarh', status: 'current' },
  PY: { code: 'PY', name: 'Puducherry', roc: 'RoC Puducherry', status: 'current' },
  RJ: { code: 'RJ', name: 'Rajasthan', roc: 'RoC Jaipur', status: 'current' },
  SK: { code: 'SK', name: 'Sikkim', roc: 'RoC Kolkata-I', status: 'current' },
  TN: { code: 'TN', name: 'Tamil Nadu', roc: 'RoC Chennai / RoC Coimbatore', status: 'current' },
  TR: { code: 'TR', name: 'Tripura', roc: 'RoC Guwahati / Shillong', status: 'current' },
  TS: { code: 'TS', name: 'Telangana', roc: 'RoC Hyderabad', status: 'current', formedYear: 2014, note: 'State formed effective 2 June 2014; replaced initial TG code.' },
  UP: { code: 'UP', name: 'Uttar Pradesh', roc: 'RoC Kanpur / RoC Noida', status: 'current' },
  UT: { code: 'UT', name: 'Uttarakhand', roc: 'RoC Dehradun', status: 'current', formedYear: 2000, note: 'Updated code replacing historical UR.' },
  WB: { code: 'WB', name: 'West Bengal', roc: 'RoC Kolkata-I / RoC Kolkata-II', status: 'current' },
};

/**
 * Documented historical / legacy MCA CIN state codes retained on older companies.
 * These are structurally valid and trigger a warning rather than an error.
 */
export const LEGACY_STATE_CODES: Readonly<Record<string, StateCodeEntry>> = {
  OR: {
    code: 'OR',
    name: 'Odisha (historical code for Orissa)',
    roc: 'RoC Cuttack',
    status: 'legacy',
    replacedBy: 'OD',
    note: 'Historical MCA code retained on older CINs incorporated before the Orissa → Odisha transition.',
  },
  TG: {
    code: 'TG',
    name: 'Telangana (initial historical code)',
    roc: 'RoC Hyderabad',
    status: 'legacy',
    replacedBy: 'TS',
    formedYear: 2014,
    note: 'Used initially after Telangana state formation in 2014 before transitioning to TS.',
  },
  UR: {
    code: 'UR',
    name: 'Uttarakhand (historical code for Uttaranchal)',
    roc: 'RoC Dehradun',
    status: 'legacy',
    replacedBy: 'UT',
    formedYear: 2000,
    note: 'Legacy MCA code retained on older CINs; newer incorporations use UT.',
  },
};

/**
 * Codes frequently confused with MCA CIN state codes (typically from GST/TIN lists or informal abbreviations).
 */
export const CONFUSED_STATE_CODES: Readonly<Record<string, ConfusedStateCodeEntry>> = {
  BH: {
    code: 'BH',
    confusedWith: 'Bihar',
    actualMcaCode: 'BR',
    explanation: 'BH is Bihar’s GST/TIN (2011 Census) code, not the standard MCA CIN code. Verify on MCA21; expected CIN code is BR.',
  },
  CT: {
    code: 'CT',
    confusedWith: 'Chhattisgarh',
    actualMcaCode: 'CG',
    explanation: 'CT is Chhattisgarh’s GST/TIN state code, not the standard MCA CIN code. Verify on MCA21; expected CIN code is CG.',
  },
  AD: {
    code: 'AD',
    confusedWith: 'Andhra Pradesh',
    actualMcaCode: 'AP',
    explanation: 'AD appears in some GST/TIN state lists, not in standard MCA CIN codes. Expected CIN code is AP.',
  },
  UK: {
    code: 'UK',
    confusedWith: 'Uttarakhand',
    actualMcaCode: 'UT',
    explanation: 'UK is a common informal abbreviation, not a standard MCA CIN code. MCA uses UT (or legacy UR).',
  },
};

export function lookupStateCode(code: string): {
  entry?: StateCodeEntry;
  confused?: ConfusedStateCodeEntry;
} {
  const upper = code.toUpperCase();
  const current = CURRENT_STATE_CODES[upper];
  if (current) return { entry: current };
  const legacy = LEGACY_STATE_CODES[upper];
  if (legacy) return { entry: legacy };
  const confused = CONFUSED_STATE_CODES[upper];
  if (confused) return { confused };
  return {};
}
