// All amounts come from the dated state response; no generic fallback amounts.
export function getNationalStandardAmount(people, standards) {
  const size = Number(people);
  if (!standards || !Number.isInteger(size) || size < 1) return NaN;
  return standards.national[Math.min(size, 4) - 1] + Math.max(0, size - 4) * standards.additionalPerson;
}

export function getHealthCareAllowance(people, age65OrOlder, standards) {
  const size = Number(people);
  const older = Number(age65OrOlder);
  if (!standards || age65OrOlder === '' || !Number.isInteger(size) || size < 1 ||
      !Number.isInteger(older) || older < 0 || older > size) return NaN;
  return (size - older) * standards.health.under65 + older * standards.health.age65OrOlder;
}

export function getHousingAllowances(people, county) {
  const size = Number(people);
  if (!county || !Number.isInteger(size) || size < 1) return null;
  // USTP has a single 5-or-more category; do not invent increments after 5.
  const index = (Math.min(size, 5) - 1) * 2;
  return { operating: county.housing[index], mortgageRent: county.housing[index + 1] };
}

export function getTransportationOperatingAllowance(vehicleCount, county) {
  if (!county || !Number.isInteger(vehicleCount) || vehicleCount < 0 || vehicleCount > 2) return NaN;
  return vehicleCount === 0 ? 0 : county.transportOperating[vehicleCount - 1];
}

export function getDatedMedianIncome(people, standards) {
  const size = Number(people);
  if (!standards || !Number.isInteger(size) || size < 1) return null;
  return standards.median[Math.min(size, 4) - 1] + Math.max(0, size - 4) * standards.medianAdditionalPerson;
}
