# Homestead estimator review

The route is `/homestead-exemption-estimator`. Keep it out of the search index until the legal and page reviews are complete. It has no connection to the Chapter 13 or means test tools.

## Reusing the data

Import `getHomesteadRule(stateCode, filingDate)`, `homesteadQuestions(input)` and `estimateHomestead(input)` from `lib/exemptions/homestead.mjs`. The state is a two-letter postal code. Dates are local YYYY-MM-DD strings. Dollar inputs are dollars, not cents. Share is a percentage. The calculation subtracts whole-property debts before applying ownership. This assumes liens encumber the entire home and reduce owners’ interests proportionately. It does not value a partial interest on the market.

Only consume a numeric result when status is estimated or uncapped. An uncapped state rule still has conditions. A review or invalid result has null coverage and excess. Never coerce either to zero. Even numeric excess is a comparison with one limit, not a Chapter 7 distribution or Chapter 13 liquidation floor. Account separately for exemptions already allocated, lien validity, sale costs, title, transfers, the complete exemption election and the federal limits in 11 USC § 522(o), (p) and (q). No automatic doubling, wildcard, proceeds or special tenancy analysis. This version screens primary residences only.

## Maintaining the schedule

The starting point was the USBankruptcyHelp homestead estimator and its Georgia resolver. The Yontz Law data in `data/exemptions/homestead.mjs` is independent. Its compilation date records research, not attorney approval. See each jurisdiction’s sources and read the governing law before release. Coverage windows are inclusive, intentionally bounded and can be shorter than the law’s effective period. Missing windows fail closed. Extend a window or append a row only after checking amendments, effective dates, adjustments and county data. Add a boundary test each time.

- Arizona uses A.R.S. § 33-1101(D). Starting at $400,000, multiply by successive August CPI-U ratios and round up to $100 each January. See tests for indices.
- California uses § 704 only. Annual California CPI-U values for 2020 through 2025 were 285.315, 297.371, 319.224, 331.804, 341.951 and 352.508. The estimates compound from $300,000 and $600,000 with nearest-$25 rounding each year. Verify the rounding convention and county figure. No automatic § 703 comparison.
- Washington uses WCRER 2025 annual single-family sales for 2026 filings. Garfield has no reported value. Do not substitute the statewide median.
- Recheck annual rules before January, including CA, HI, MT, UT and WA. Check NY and VA before April 2027. The overall review horizon is June 30, 2027. Confirm current New York tiers against the official adjustment notice. The attached cross-check is secondary. Montana’s two sources differ by $1. Resolve before release.
- NJ and PA provide a conditional federal comparison only. In other states this tool estimates the state system only. It does not select the best scheme or determine federal eligibility. Check special cases such as dependent occupancy, prior debts, shared title, trusts, declarations, property classification, competing claims and enhanced limits directly.
- Test from the project root with `node --test tests/*.test.js tests/*.test.mjs`. Review the results with sample filings and confirm source links before publishing.
