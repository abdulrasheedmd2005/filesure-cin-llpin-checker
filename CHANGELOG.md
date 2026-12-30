# Changelog

## Unreleased

### Fixed

- CSV downloads and TSV clipboard exports now prefix potential formulas with an apostrophe, including formulas hidden behind whitespace or invisible characters.
- Editing the input clears previous results, export controls and notices until the next check.
- CIN Anatomy tabs now support Left and Right with wraparound, Home and End. Tab moves from the selected segment to its labelled panel.

### Tests

- Added regression coverage for both export formats, editing after validation and keyboard focus.
- Extended horizontal overflow checks to 360px and 1440px alongside 320px, 390px, 768px and 1280px with sample results and CIN Anatomy open.
