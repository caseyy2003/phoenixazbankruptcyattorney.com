# Vehicle Exemption Estimator

The standalone route is `/vehicle-exemption-estimator`. The tools directory, Resources menu and home page link to it. The Chapter 13 calculator uses the same rules. The Chapter 7 calculator is unchanged.

## How to use the shared code

- `data/exemptions/vehicle.mjs` holds the dated table, sources and state election flags. Dollar limits are whole dollars.
- `lib/exemptions/vehicle.mjs` exports `getVehicleRule(state, date, system)`, `vehicleQuestions(rule, input)`, `vehicleEquity(input)` and `estimateVehicle(input)`. Pass an ISO filing date and choose one system for the entire case.
- Pass one or two owned personal vehicles, each with the whole value and total secured payoff. Enter each filing owner's share as a percentage. A third party's share stays outside the calculation. Use wholesale values for the Hawaii and Massachusetts state scenarios.
- Returned amounts are integer **cents**. Handle `error` before displaying any amount. When `review` is present, show equity only. Never coerce missing protection to zero or use an unknown amount as a Chapter 13 liquidation floor.
- Collect the current rule's questions again after changing facts. General allowances require a confirmed amount reserved for vehicles. Texas uses the balance after other claimed personal property. A sole vehicle allowance chooses the largest eligible protection per owner, while shared pools are spent in input order. Arizona and Washington also compare combining spouses' allowances on a shared vehicle.

## Chapter 13 plan payment calculator

`lib/chapter13/vehicles.mjs` maps the plan’s state name, filing date, loan balances, other liens and ownership shares to one vehicle estimate. It reuses the domicile answer and exemption system when the calculator has already estimated a homestead. When the user enters their own protected amounts, they must verify that the same system applies across assets. For Hawaii and Massachusetts state rules the separate wholesale value bounds the exemption. It does not change the market value or the loan calculation.

For three to twenty vehicles, dates outside the supported period or unresolved eligibility, use confirmed protected amounts for the entire group. The calculator cannot independently check a manual allocation against all potential exemptions. An explicit zero is valid. An unknown amount on positive equity blocks the plan estimate. Vehicles with no positive equity still go through the loan and surrender calculations.

The input summary and printable results use the same per-vehicle breakdown. Only the uncovered total is converted from cents to dollars for the liquidation calculation. The existing plan calculations apply costs, priorities, the unsecured debt cap and projected disposable income separately.

## Limits and review

The table covers December 1, 2026 through March 31, 2027. Check the linked sources before extending coverage, particularly California, New York and Virginia adjustments. Recheck federal elections and amount changes. Arizona compounds the August CPI-U year over year and rounds each January adjustment up to the next $100. Missouri changes its base amount January 1, 2027.

This is an educational base estimate. It cannot establish domicile, legal ownership, exemption elections, tracing, creditor exceptions, spousal rights or whether someone keeps a vehicle. It assumes no other cars or bicycles draw from these limits. It excludes extra wildcard and carryover claims such as Wisconsin consumer goods and the 2027 Missouri household goods allocation. California models only the § 703.140 option. Arkansas state elections require review. Minnesota's published statute and Commerce table differ on the regular disability-use amount ($27,500 and $27,000). That category requires review.

Before using this in another calculator, review the legal assumptions and collect the necessary vehicle and ownership facts. The means test's transportation expenses and a Chapter 13 liquidation calculation serve different purposes.

Run `node --test tests/*.test.*` after updating a limit. Add a test for both sides of each new effective date.
