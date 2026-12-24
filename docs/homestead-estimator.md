# Homestead estimator review

The route is `/homestead-exemption-estimator`. The route allows indexing and declares the production URL as canonical. The sitemap configuration includes ordinary page routes. The Chapter 13 plan payment calculator shares the underlying rules. The means test does not use them.

## Reusing the data

Import `getHomesteadRule(stateCode, filingDate)`, `homesteadQuestions(input)` and `estimateHomestead(input)` from `lib/exemptions/homestead.mjs`. The state is a two-letter postal code. Dates are local YYYY-MM-DD strings. Dollar inputs are dollars, not cents. Share is a percentage. The calculation subtracts whole-property debts before applying ownership. This assumes liens encumber the entire home and reduce owners’ interests proportionately. It does not value a partial interest on the market.

Only consume a numeric result when status is estimated or uncapped. An uncapped state rule still has conditions. A review or invalid result has null coverage and excess. Never coerce either to zero. Even numeric excess is a comparison with one limit, not a Chapter 7 distribution or Chapter 13 liquidation floor. Account separately for exemptions already allocated, lien validity, sale costs, title, transfers, the complete exemption election and the federal limits in 11 USC § 522(o), (p) and (q). No automatic doubling, wildcard, proceeds or special tenancy analysis. This version screens primary residences only.

## Chapter 13 integration

The primary residence step calls `planHomestead` in `lib/chapter13/homestead.mjs`. It translates state names to codes, combines active mortgage balances and passes the filing date, whole-home value, other liens and ownership percentage to the shared resolver. A home without positive equity contributes zero. A manual entry must fall between zero and the equity included in the case.

The automatic path models a single claimant, with one shared limit for an Arizona couple. In other joint cases, a shared claim requires a confirmed manual amount. Unresolved positive equity blocks the payment estimate. Changing the state, date, filing type or ownership clears earlier answers. Changes in balances also clear a manual amount.

Only the remaining home equity enters gross nonexempt assets. The existing calculation then accounts for other assets, estimated liquidation costs, priority debt and the general unsecured claim cap. The same home breakdown appears in the intake, results and print view. Keep this comparison separate from monthly housing expenses and mortgage arrears.

## Maintaining the schedule

The starting point was the USBankruptcyHelp homestead estimator and its Georgia resolver. The Yontz Law data in `data/exemptions/homestead.mjs` is independent. Its compilation date records research, not attorney approval. See each jurisdiction’s sources and read the governing law before release. Coverage windows are inclusive, intentionally bounded and can be shorter than the law’s effective period. Missing windows fail closed. Extend a window or append a row only after checking amendments, effective dates, adjustments and county data. Add a boundary test each time.

- Arizona uses A.R.S. § 33-1101(D). Starting at $400,000, multiply by successive August CPI-U ratios and round up to $100 each January. See tests for indices.
- See the [December review and January changes](homestead-review-2026-12-24.md) for California’s AB 2782, Hawaii’s session laws and Montana’s Department of Revenue figures. California requires the prior year’s county median. The § 703 alternative remains outside the model.
- Check the [Utah State Auditor](https://auditor.utah.gov/audit-reports/data-and-statistics/) for the 2027 notice. Compare it with the $55,600 formula estimate, update the value if necessary, link the notice and remove the provisional flag and warning. Update the test with the published value.
- For 2026 Washington filings, the WCRER 2025 annual column covers all 39 counties. For 2027, the pendingCounty rule uses only the minimum to determine full coverage. A null limit means the exact cap is unknown. Above the minimum, coverage and excess stay null. Once [WCRER](https://wcrer.be.uw.edu/housing-market-data-toolkit/annual-median-price/) publishes the 2026 annual table, switch the 2027 period to county, add the 39 values, keep the floor, update the note and link, and test the year boundary. Never substitute quarterly or statewide prices.
- The New York DFS notice supplies all three tiers through March 31, 2027. Recheck Maine, New York and Virginia before April and all remaining schedules before July 2027.
- New Jersey and Pennsylvania offer a conditional federal comparison only. Elsewhere the tool estimates the state or district system only. It cannot determine the best election or federal eligibility. Check dependent occupancy, prior debts, shared title, trusts, declarations, property classification, competing claims and enhanced limits separately.
- Run `node --test tests/*.test.js tests/*.test.mjs` from the project root. Review sample filings and confirm source links before publishing.

## Dollar entry

The shared Amount component uses `editDollars` in `lib/exemptions/currencyInput.mjs` to group digits as the user types. It preserves cents, accepts US currency pastes and leaves invalid input visible for validation. Ownership percentage bypasses the formatter. The calculation layer validates the original grouping before removing commas.
