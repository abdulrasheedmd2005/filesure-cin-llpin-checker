/**
 * Verified real-world public reference identifiers documented in RESEARCH.md §8.
 * Displayed strictly as illustrative public reference notes — NOT live MCA queries.
 */
export const REFERENCE_SAMPLES: Readonly<Record<string, string>> = {
  L17110MH1973PLC019786: 'Reliance Industries Limited',
  L22210MH1995PLC084781: 'Tata Consultancy Services Limited',
  L85110KA1981PLC013115: 'Infosys Limited',
  U62013MH2023PTC411571: 'FileSure India Private Limited',
  L65920MH1994PLC080618: 'HDFC Bank Limited',
  L93030DL2010PLC198141: 'Eternal Limited (formerly Zomato)',
  L40101DL1975GOI007966: 'NTPC Limited',
  U85110MH2010NPL207270: 'Reliance Foundation',
  U72900AP2021OPC119532: 'U Data Labs (OPC) Private Limited',
  L27100MH1907PLC000260: 'Tata Steel Limited',
  L16005WB1910PLC001985: 'ITC Limited',
  L99999MH1863PLC000002: 'The Bombay Burmah Trading Corporation Limited',
  U72900KA2003PTC033028: 'Google India Private Limited',
  'AAC-4362': 'Price Waterhouse & Co Chartered Accountants LLP',
  'AAE-4231': 'Cleanmax Harsha Solar LLP',
};

/**
 * Curated mixed sample input for "Try sample data", demonstrating valid CINs,
 * valid LLPINs, legacy state codes, lowercase normalization, duplicates, and exact errors.
 */
export const SAMPLE_BATCH_INPUT = [
  'L17110MH1973PLC019786',
  'u62013mh2023ptc411571',
  'L40101DL1975GOI007966',
  'U85110MH2010NPL207270',
  'U72900AP2021OPC119532',
  'AAC-4362',
  'aae-4231',
  'U40100OR2009PTC011223',
  'X1234ABH2099ZZZ12345A',
  'AAA1234',
  'L17110MH1973PLC019786',
].join('\n');
