export interface NicDivisionInfo {
  division: string;
  section: string;
  title: string;
}

export interface NicSubclassInfo {
  code: string;
  era: 'NIC-2004' | 'NIC-2008' | 'NIC-2004/2008';
  title: string;
  note?: string;
}

/**
 * Official MoSPI NIC-2008 2-digit Divisions (88 divisions, Sections A–U).
 * Source: https://mospi.gov.in/sites/default/files/main_menu/national_industrial_classification/nic_2008_17apr09.pdf
 */
export const NIC_2008_DIVISIONS: Readonly<Record<string, NicDivisionInfo>> = {
  '01': { division: '01', section: 'A', title: 'Crop and animal production, hunting and related service activities' },
  '02': { division: '02', section: 'A', title: 'Forestry and logging' },
  '03': { division: '03', section: 'A', title: 'Fishing and aquaculture' },
  '05': { division: '05', section: 'B', title: 'Mining of coal and lignite' },
  '06': { division: '06', section: 'B', title: 'Extraction of crude petroleum and natural gas' },
  '07': { division: '07', section: 'B', title: 'Mining of metal ores' },
  '08': { division: '08', section: 'B', title: 'Other mining and quarrying' },
  '09': { division: '09', section: 'B', title: 'Mining support service activities' },
  '10': { division: '10', section: 'C', title: 'Manufacture of food products' },
  '11': { division: '11', section: 'C', title: 'Manufacture of beverages' },
  '12': { division: '12', section: 'C', title: 'Manufacture of tobacco products' },
  '13': { division: '13', section: 'C', title: 'Manufacture of textiles' },
  '14': { division: '14', section: 'C', title: 'Manufacture of wearing apparel' },
  '15': { division: '15', section: 'C', title: 'Manufacture of leather and related products' },
  '16': { division: '16', section: 'C', title: 'Manufacture of wood and products of wood and cork (except furniture)' },
  '17': { division: '17', section: 'C', title: 'Manufacture of paper and paper products' },
  '18': { division: '18', section: 'C', title: 'Printing and reproduction of recorded media' },
  '19': { division: '19', section: 'C', title: 'Manufacture of coke and refined petroleum products' },
  '20': { division: '20', section: 'C', title: 'Manufacture of chemicals and chemical products' },
  '21': { division: '21', section: 'C', title: 'Manufacture of pharmaceuticals, medicinal chemical and botanical products' },
  '22': { division: '22', section: 'C', title: 'Manufacture of rubber and plastics products' },
  '23': { division: '23', section: 'C', title: 'Manufacture of other non-metallic mineral products' },
  '24': { division: '24', section: 'C', title: 'Manufacture of basic metals' },
  '25': { division: '25', section: 'C', title: 'Manufacture of fabricated metal products (except machinery and equipment)' },
  '26': { division: '26', section: 'C', title: 'Manufacture of computer, electronic and optical products' },
  '27': { division: '27', section: 'C', title: 'Manufacture of electrical equipment' },
  '28': { division: '28', section: 'C', title: 'Manufacture of machinery and equipment n.e.c.' },
  '29': { division: '29', section: 'C', title: 'Manufacture of motor vehicles, trailers and semi-trailers' },
  '30': { division: '30', section: 'C', title: 'Manufacture of other transport equipment' },
  '31': { division: '31', section: 'C', title: 'Manufacture of furniture' },
  '32': { division: '32', section: 'C', title: 'Other manufacturing' },
  '33': { division: '33', section: 'C', title: 'Repair and installation of machinery and equipment' },
  '35': { division: '35', section: 'D', title: 'Electricity, gas, steam and air conditioning supply' },
  '36': { division: '36', section: 'E', title: 'Water collection, treatment and supply' },
  '37': { division: '37', section: 'E', title: 'Sewerage' },
  '38': { division: '38', section: 'E', title: 'Waste collection, treatment and disposal activities; materials recovery' },
  '39': { division: '39', section: 'E', title: 'Remediation activities and other waste management services' },
  '41': { division: '41', section: 'F', title: 'Construction of buildings' },
  '42': { division: '42', section: 'F', title: 'Civil engineering' },
  '43': { division: '43', section: 'F', title: 'Specialized construction activities' },
  '45': { division: '45', section: 'G', title: 'Wholesale and retail trade and repair of motor vehicles and motorcycles' },
  '46': { division: '46', section: 'G', title: 'Wholesale trade, except of motor vehicles and motorcycles' },
  '47': { division: '47', section: 'G', title: 'Retail trade, except of motor vehicles and motorcycles' },
  '49': { division: '49', section: 'H', title: 'Land transport and transport via pipelines' },
  '50': { division: '50', section: 'H', title: 'Water transport' },
  '51': { division: '51', section: 'H', title: 'Air transport' },
  '52': { division: '52', section: 'H', title: 'Warehousing and support activities for transportation' },
  '53': { division: '53', section: 'H', title: 'Postal and courier activities' },
  '55': { division: '55', section: 'I', title: 'Accommodation' },
  '56': { division: '56', section: 'I', title: 'Food and beverage service activities' },
  '58': { division: '58', section: 'J', title: 'Publishing activities' },
  '59': { division: '59', section: 'J', title: 'Motion picture, video and television programme production' },
  '60': { division: '60', section: 'J', title: 'Broadcasting and programming activities' },
  '61': { division: '61', section: 'J', title: 'Telecommunications' },
  '62': { division: '62', section: 'J', title: 'Computer programming, consultancy and related activities' },
  '63': { division: '63', section: 'J', title: 'Information service activities' },
  '64': { division: '64', section: 'K', title: 'Financial service activities, except insurance and pension funding' },
  '65': { division: '65', section: 'K', title: 'Insurance, reinsurance and pension funding, except compulsory social security' },
  '66': { division: '66', section: 'K', title: 'Activities auxiliary to financial service and insurance activities' },
  '68': { division: '68', section: 'L', title: 'Real estate activities' },
  '69': { division: '69', section: 'M', title: 'Legal and accounting activities' },
  '70': { division: '70', section: 'M', title: 'Activities of head offices; management consultancy activities' },
  '71': { division: '71', section: 'M', title: 'Architecture and engineering activities; technical testing and analysis' },
  '72': { division: '72', section: 'M', title: 'Scientific research and development' },
  '73': { division: '73', section: 'M', title: 'Advertising and market research' },
  '74': { division: '74', section: 'M', title: 'Other professional, scientific and technical activities' },
  '75': { division: '75', section: 'M', title: 'Veterinary activities' },
  '77': { division: '77', section: 'N', title: 'Rental and leasing activities' },
  '78': { division: '78', section: 'N', title: 'Employment activities' },
  '79': { division: '79', section: 'N', title: 'Travel agency, tour operator and other reservation service activities' },
  '80': { division: '80', section: 'N', title: 'Security and investigation activities' },
  '81': { division: '81', section: 'N', title: 'Services to buildings and landscape activities' },
  '82': { division: '82', section: 'N', title: 'Office administrative, office support and other business support activities' },
  '84': { division: '84', section: 'O', title: 'Public administration and defence; compulsory social security' },
  '85': { division: '85', section: 'P', title: 'Education' },
  '86': { division: '86', section: 'Q', title: 'Human health activities' },
  '87': { division: '87', section: 'Q', title: 'Residential care activities' },
  '88': { division: '88', section: 'Q', title: 'Social work activities without accommodation' },
  '90': { division: '90', section: 'R', title: 'Creative, arts and entertainment activities' },
  '91': { division: '91', section: 'R', title: 'Libraries, archives, museums and other cultural activities' },
  '92': { division: '92', section: 'R', title: 'Gambling and betting activities' },
  '93': { division: '93', section: 'R', title: 'Sports activities and amusement and recreation activities' },
  '94': { division: '94', section: 'S', title: 'Activities of membership organizations' },
  '95': { division: '95', section: 'S', title: 'Repair of computers and personal and household goods' },
  '96': { division: '96', section: 'S', title: 'Other personal service activities' },
  '97': { division: '97', section: 'T', title: 'Activities of households as employers of domestic personnel' },
  '98': { division: '98', section: 'T', title: 'Undifferentiated goods- and services-producing activities of households for own use' },
  '99': { division: '99', section: 'U', title: 'Activities of extraterritorial organizations and bodies' },
};

/**
 * Key NIC-2004 divisions frequently observed inside legacy Indian CINs whose meanings shifted
 * substantially in NIC-2008. Used purely to flag accurate historical context without guessing.
 */
export const KEY_NIC_2004_DIVISIONS: Readonly<Record<string, string>> = {
  '16': 'Manufacture of tobacco products (NIC-2004)',
  '17': 'Manufacture of textiles (NIC-2004; shifted to Division 13 in NIC-2008)',
  '22': 'Publishing, printing and reproduction of recorded media (NIC-2004; shifted to Divisions 18/58 in NIC-2008)',
  '27': 'Manufacture of basic metals (NIC-2004; shifted to Division 24 in NIC-2008)',
  '40': 'Electricity, gas, steam and hot water supply (NIC-2004; shifted to Division 35 in NIC-2008)',
  '65': 'Financial intermediation, except insurance and pension funding (NIC-2004; shifted to Division 64 in NIC-2008)',
  '72': 'Computer and related activities (NIC-2004; shifted to Division 62 in NIC-2008)',
  '85': 'Health and social work (NIC-2004; shifted to Divisions 86–88 in NIC-2008)',
  '93': 'Other service activities (NIC-2004; shifted to Division 96 in NIC-2008)',
};

/**
 * Strictly verified 5-digit sub-classes from RESEARCH.md and official MoSPI / MCA sources.
 * We intentionally do NOT invent or bulk-generate unverified 5-digit descriptions.
 */
export const VERIFIED_NIC_SUBCLASSES: Readonly<Record<string, NicSubclassInfo>> = {
  '16005': {
    code: '16005',
    era: 'NIC-2004',
    title: 'Manufacture of chewing tobacco, zarda, snuff, pan masala and related tobacco products',
  },
  '17110': {
    code: '17110',
    era: 'NIC-2004',
    title: 'Preparation and spinning of textile fibre including weaving of textiles',
    note: 'Legacy NIC-2004 code retained on older CINs (e.g., Reliance Industries Ltd., 1973).',
  },
  '22210': {
    code: '22210',
    era: 'NIC-2004',
    title: 'Printing',
    note: 'Legacy NIC-2004 code retained in older CINs (e.g., TCS Ltd., 1995).',
  },
  '27100': {
    code: '27100',
    era: 'NIC-2004',
    title: 'Manufacture of basic iron and steel',
    note: 'Legacy NIC-2004 code retained in older CINs (e.g., Tata Steel Ltd., 1907).',
  },
  '40101': {
    code: '40101',
    era: 'NIC-2004',
    title: 'Generation and distribution of electric energy (thermal/conventional)',
    note: 'Legacy NIC-2004 code retained in older CINs (e.g., NTPC Ltd., 1975).',
  },
  '62011': {
    code: '62011',
    era: 'NIC-2008',
    title: 'Writing, modifying, testing of computer programs to meet client needs',
  },
  '62013': {
    code: '62013',
    era: 'NIC-2008',
    title: 'Providing software support and maintenance to the clients',
  },
  '65920': {
    code: '65920',
    era: 'NIC-2004',
    title: 'Other credit granting',
    note: 'Legacy NIC-2004 financial intermediation code (e.g., HDFC Bank Ltd., 1994).',
  },
  '70200': {
    code: '70200',
    era: 'NIC-2008',
    title: 'Management consultancy activities',
  },
  '72200': {
    code: '72200',
    era: 'NIC-2004',
    title: 'Software publishing, consultancy and supply',
    note: 'Widely retained in pre-NIC-2008 / transition IT company CINs.',
  },
  '72900': {
    code: '72900',
    era: 'NIC-2004',
    title: 'Other computer related activities',
    note: 'Legacy NIC-2004 IT code widely used in older/transition CINs.',
  },
  '74999': {
    code: '74999',
    era: 'NIC-2004/2008',
    title: 'Other business / professional, scientific and technical activities n.e.c.',
  },
  '85110': {
    code: '85110',
    era: 'NIC-2004',
    title: 'Hospital activities (Health and social work division)',
    note: 'Legacy NIC-2004 code; differs completely from NIC-2008 Division 85 (Education).',
  },
  '93030': {
    code: '93030',
    era: 'NIC-2004',
    title: 'Funeral and related activities (legacy Other service activities division)',
    note: 'Legacy NIC-2004 code retained on historical CINs; verify actual business objects on MCA21.',
  },
  '99999': {
    code: '99999',
    era: 'NIC-2004',
    title: 'Legacy / unclassified placeholder code',
    note: 'Observed in very old MCA21 migrated CINs such as 19th-century corporations (e.g., 1863).',
  },
};

export interface NicLookupResult {
  code: string;
  division: string;
  matchLevel: 'exact-subclass' | 'division-only' | 'nic2004-division-only' | 'unmapped';
  label: string;
  explanation: string;
  authority: string;
  hasEraAmbiguity: boolean;
}

export function lookupNicCode(code: string, incorporationYear?: number): NicLookupResult {
  const division = code.slice(0, 2);
  const exact = VERIFIED_NIC_SUBCLASSES[code];
  const div2008 = NIC_2008_DIVISIONS[division];
  const div2004 = KEY_NIC_2004_DIVISIONS[division];
  const isLegacyYear = incorporationYear !== undefined && incorporationYear < 2014;

  if (exact) {
    const dualContext =
      exact.era === 'NIC-2004' && div2008
        ? ` Note: Under NIC-2008, Division ${division} instead covers "${div2008.title}".`
        : '';
    return {
      code,
      division,
      matchLevel: 'exact-subclass',
      label: exact.title,
      explanation: `${exact.era} verified sub-class match.${exact.note ? ` ${exact.note}` : ''}${dualContext}`,
      authority: exact.era,
      hasEraAmbiguity: exact.era === 'NIC-2004' && !isLegacyYear,
    };
  }

  if (div2008 && div2004 && isLegacyYear) {
    return {
      code,
      division,
      matchLevel: 'nic2004-division-only',
      label: `Division ${division}: ${div2004}`,
      explanation: `Division-level match only (exact 5-digit sub-class ${code} is not bundled). Pre-2014 CINs frequently retain NIC-2004 codes. Under NIC-2008, Division ${division} means "${div2008.title}".`,
      authority: 'NIC-2004 / NIC-2008',
      hasEraAmbiguity: true,
    };
  }

  if (div2008) {
    const shiftedNote = div2004
      ? ` If this CIN reflects legacy NIC-2004, Division ${division} meant: ${div2004}.`
      : '';
    return {
      code,
      division,
      matchLevel: 'division-only',
      label: `Section ${div2008.section} · Div ${division}: ${div2008.title}`,
      explanation: `NIC-2008 division-level match (exact 5-digit sub-class ${code} is not bundled — verify sub-class via MoSPI NIC directory).${shiftedNote}`,
      authority: 'MoSPI NIC-2008 (Division)',
      hasEraAmbiguity: Boolean(div2004),
    };
  }

  if (div2004) {
    return {
      code,
      division,
      matchLevel: 'nic2004-division-only',
      label: `Legacy NIC-2004 Div ${division}: ${div2004}`,
      explanation: `Division ${division} is not active in NIC-2008 but exists in legacy NIC-2004. This CIN is NOT rejected solely because the code is historical.`,
      authority: 'MoSPI NIC-2004 (Division)',
      hasEraAmbiguity: true,
    };
  }

  return {
    code,
    division,
    matchLevel: 'unmapped',
    label: `NIC code ${code} (Division ${division} not mapped locally)`,
    explanation: 'Syntactically valid 5-digit industry code. Exact mapping is not present in the bundled dictionary — confirm via MoSPI NIC-2004 / NIC-2008 or MCA21.',
    authority: 'Unmapped locally',
    hasEraAmbiguity: true,
  };
}
